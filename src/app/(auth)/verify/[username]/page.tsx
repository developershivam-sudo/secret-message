'use client'

import * as z from 'zod';
import axios, { AxiosError } from 'axios';
import { ApiResponse } from '@/types/ApiResponse';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { verifySchema } from '@/schemas/verifySchema';
import { zodResolver } from '@hookform/resolvers/zod';

const VerifyAccount = () => {
  const router = useRouter();
  const params = useParams<{ username: string }>();

  const form = useForm<z.infer<typeof verifySchema>>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      verifyCode: ""
    }
  });

  const onSubmit = async (data: z.infer<typeof verifySchema>) => {
    try {
      const response = await axios.post('/api/verify-code', {
        username: params.username,
        code: data.verifyCode
      })

      toast.success('Success', { description: response.data.message })
      router.replace('sign-in');

    } catch (error) {
      console.error("Error in signing up", error);
      const axiosError = error as AxiosError<ApiResponse>;

      if (axiosError.response?.data.message === 'Verification code has expired') {
        toast.error('Error', { description: axiosError.response?.data.message })
        router.replace('sign-up');
      }
      toast.error('Signup failed', {
        description: axiosError.response?.data.message
      });
    }
  }

  return (
    <div className='flex justify-center items-center min-h-screen bg-[#435b70]'>
      <div className='w-full max-w-md space-y-8 rounded-lg bg-card p-8 text-card-foreground shadow-md'>
        <div className='text-center'>
          <h1 className='text-4xl font-extrabold tracking-tight mb-6'>Verify Your Account</h1>
          <p className='mb-4 text-muted-foreground'>Enter the verification code sent to your email</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="verifyCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Verification Code</FormLabel>
                  <FormControl>
                    <Input placeholder="6 digit otp"
                      {...field}
                      autoComplete="one-time-code"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className='hover:cursor-pointer'>Submit</Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default VerifyAccount;