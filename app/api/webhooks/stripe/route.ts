import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const customerId = session.customer as string;
        const userId = session.metadata?.userId;

        if (!userId) break;

        if (session.mode === 'subscription') {
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
          const priceId = subscription.items.data[0].price.id;

          let plan = 'pro_monthly';
          if (priceId === process.env.STRIPE_PRICE_YEARLY) plan = 'pro_yearly';

          await prisma.user.update({
            where: { id: userId },
            data: {
              stripeCustomerId: customerId,
              subscriptionStatus: subscription.status,
              plan,
              credits: { increment: 100 },
            },
          });
        } else if (session.mode === 'payment') {
          const creditsToAdd = parseInt(session.metadata?.credits || '0', 10);
          await prisma.user.update({
            where: { id: userId },
            data: {
              stripeCustomerId: customerId,
              credits: { increment: creditsToAdd },
            },
          });
        }
        break;
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = await prisma.user.findUnique({
          where: { stripeCustomerId: customerId },
        });

        if (user) {
          const isActive = subscription.status === 'active' || subscription.status === 'trialing';
          await prisma.user.update({
            where: { id: user.id },
            data: {
              subscriptionStatus: subscription.status,
              plan: isActive ? (subscription.items.data[0].price.id === process.env.STRIPE_PRICE_YEARLY ? 'pro_yearly' : 'pro_monthly') : 'free',
            },
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          const customerId = invoice.customer as string;
          const user = await prisma.user.findUnique({
            where: { stripeCustomerId: customerId },
          });
          if (user && user.plan !== 'free') {
            await prisma.user.update({
              where: { id: user.id },
              data: { credits: { increment: 100 } },
            });
          }
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}