'use client'

import Link from 'next/link'
import Autoplay from 'embla-carousel-autoplay'
import { ArrowRight, LockKeyhole, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import messages from '@/messages.json'

const features = [
  {
    icon: LockKeyhole,
    title: 'Stay anonymous',
    description: 'Your identity stays private while you share what you really think.',
  },
  {
    icon: MessageCircle,
    title: 'Start a conversation',
    description: 'Give friends a simple way to send you thoughtful, honest messages.',
  },
  {
    icon: ShieldCheck,
    title: 'You’re in control',
    description: 'Choose when to accept messages and manage them from your dashboard.',
  },
]

export default function Home() {
  return (
    <main className="min-h-[calc(100vh-73px)] bg-background">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm text-muted-foreground shadow-sm">
            <Sparkles className="size-4 text-primary" />
            A little mystery makes every message better
          </div>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Make room for <span className="text-primary">honest</span> conversations.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Get anonymous messages from the people around you. Share your link,
            invite a little curiosity, and see what they really want to say.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="cursor-pointer">
              <Link href="/sign-up">
                Create your profile
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="cursor-pointer">
              <Link href="/sign-in">I already have an account</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Free to join · No public replies · Your inbox, your rules
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 rounded-3xl bg-muted/70 blur-2xl" />
          <Card className="relative overflow-hidden rounded-2xl shadow-lg">
            <CardHeader className="border-b bg-muted/30 px-6 py-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">A peek in the inbox</p>
                  <h2 className="mt-1 text-xl font-semibold">Messages, without the names</h2>
                </div>
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background shadow-sm">
                  <MessageCircle className="size-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <Carousel
                plugins={[Autoplay({ delay: 4000, stopOnInteraction: true })]}
                opts={{ loop: true }}
                className="mx-10"
              >
                <CarouselContent>
                  {messages.map((message, index) => (
                    <CarouselItem key={`${message.title}-${index}`}>
                      <div className="min-h-56 rounded-xl border bg-background p-6">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="size-2 rounded-full bg-primary" />
                          Anonymous message
                        </div>
                        <p className="mt-6 text-xl font-medium leading-relaxed">
                          “{message.content}”
                        </p>
                        <p className="mt-5 text-xs text-muted-foreground">
                          {message.recieved}
                        </p>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="-left-10" />
                <CarouselNext className="-right-10" />
              </Carousel>
              <div className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <LockKeyhole className="size-4" />
                Your messages are private to you
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-10 sm:px-6 md:grid-cols-3 md:py-14 lg:px-8">
          {features.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="border-0 bg-card shadow-sm">
              <CardContent className="flex gap-4 p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Icon className="size-5" />
                </div>
                <div>
                  <h2 className="font-semibold">{title}</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
        © 2026 Mystery Message. All rights reserved.
      </footer>
    </main>
  )
}
