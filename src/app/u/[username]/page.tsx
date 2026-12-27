'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import axios, { AxiosError } from 'axios'
import { Loader2, Send, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import * as z from 'zod'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { messageSchema } from '@/schemas/messageSchema'
import { ApiResponse } from '@/types/ApiResponse'

type MessageForm = z.infer<typeof messageSchema>

const sampleQuestions = [
  'What is a small thing that made you smile today?',
  'If you could learn one new skill instantly, what would it be?',
  'What is a place you would love to visit someday?',
]

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>()
  const username = Array.isArray(params.username)
    ? params.username[0]
    : params.username

  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<MessageForm>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      content: '',
    },
  })

  const fetchSuggestions = async () => {
    setIsSuggesting(true)
    setSuggestions([])

    try {
      const response = await fetch('/api/suggest-messages', {
        method: 'POST',
      })

      if (!response.ok || !response.body) {
        throw new Error('Failed to generate suggestions')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let generatedText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''

        for (const part of parts) {
          if (!part.startsWith('data: ')) continue

          const data = JSON.parse(part.slice(6))
          if (data.content) {
            generatedText += data.content
            setSuggestions(
              Array.from(
                new Set(
                  generatedText
                    .split('||')
                    .map((item) => item.replace(/^["']|["']$/g, '').trim())
                    .filter(Boolean)
                )
              )
            )
          }
        }
      }
    } catch (error) {
      console.error('Error fetching suggestions', error)
      toast.error('Could not generate suggestions')
    } finally {
      setIsSuggesting(false)
    }
  }

  const onSubmit = async (data: MessageForm) => {
    setIsSubmitting(true)

    try {
      const response = await axios.post<ApiResponse>('/api/send-message', {
        username,
        content: data.content,
      })

      toast.success('Message sent', {
        description: response.data.message,
      })
      form.reset()
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>
      toast.error('Message not sent', {
        description:
          axiosError.response?.data.message ||
          'Something went wrong. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-80px)] bg-background px-4 py-8 md:py-10">
      <div className="mx-auto w-full max-w-2xl rounded-lg bg-card p-6 text-card-foreground shadow-sm md:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Send an Anonymous Message
          </h1>
          <p className="mt-3 text-sm text-muted-foreground md:text-base">
            Send a private message to <span className="font-semibold text-foreground">@{username}</span>
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your message</FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      rows={6}
                      maxLength={300}
                      placeholder="Write your anonymous message..."
                      className="min-h-32 w-full resize-y rounded-md border border-input bg-transparent px-3 py-3 text-base shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                    />
                  </FormControl>
                  <div className="flex items-start justify-between gap-4">
                    <FormMessage />
                    <span className="ml-auto text-xs text-muted-foreground">
                      {field.value?.length || 0}/300
                    </span>
                  </div>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send />
                  Send Message
                </>
              )}
            </Button>
          </form>
        </Form>

        <div className="my-7 border-t" />

        <div>
          <Button
            type="button"
            variant="outline"
            onClick={fetchSuggestions}
            disabled={isSuggesting}
            className="cursor-pointer"
          >
            {isSuggesting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Sparkles />
            )}
            {isSuggesting ? 'Generating suggestions...' : 'Suggest Messages'}
          </Button>

          {suggestions.length > 0 && (
            <div className="mt-4 grid gap-3">
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion}-${index}`}
                  type="button"
                  onClick={() => form.setValue('content', suggestion, { shouldValidate: true })}
                  className="w-full cursor-pointer rounded-md border px-4 py-3 text-left text-sm transition-colors hover:bg-accent"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold">Try a question</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {sampleQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() =>
                    form.setValue('content', question, { shouldValidate: true })
                  }
                  className="min-h-20 cursor-pointer rounded-md border px-3 py-3 text-left text-sm transition-colors hover:bg-accent"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}