'use client'

import React, { useState } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from 'next/navigation';
import { signInSchema } from '@/schemas/signInSchema';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { signIn } from "next-auth/react";


export default function Component() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // zod implementation
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: "",
      password: ""
    }
  })

  const onSubmit = async (data: z.infer<typeof signInSchema>) => {
    setIsSubmitting(true);
    const result = await signIn('credentials', {
      redirect: false,
      callbackUrl: '/dashboard',
      identifier: data.identifier,
      password: data.password
    })

    if (result?.error) {
      if (result.error === 'CredentialsSignIn') {
        toast.error("Login Failed", {
          description: "Incorrect username or password"
        })
      } else {
        toast.error("Error", {
          description: result.error
        })
      }
      setIsSubmitting(false);
      return;
    }

    router.replace(result?.url ?? '/dashboard');
    setIsSubmitting(false);
  }

  return (
    <div className='flex justify-center items-center min-h-screen bg-[#435b70]'>
      <div className='w-full max-w-md space-y-8 rounded-lg bg-card p-8 text-card-foreground shadow-md'>
        <div className='text-center'>
          <h1 className='text-4xl font-extrabold tracking-tight mb-6'>Join Mystery Message</h1>
          <p className='mb-4 font-semibold text-muted-foreground'>Sign In to start your anonymous adventure</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              name="identifier"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email or Username</FormLabel>
                  <FormControl>
                    <Input placeholder="email or username"
                      {...field}
                      autoComplete='email'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type='password' placeholder="password" {...field} autoComplete="current-password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting} className='hover:cursor-pointer'>
              {
                isSubmitting ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' /> Please wait
                  </>
                ) : ('Sign In')
              }
            </Button>
          </form>
        </Form>

        <div className='text-center mt-4'>
          <p>
            Not a member?{' '}
            <Link href={'/sign-up'} className='text-primary text-sm font-semibold hover:underline'>Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}