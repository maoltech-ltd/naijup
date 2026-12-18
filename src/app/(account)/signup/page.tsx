"use client";
import { useAppDispatch } from '@/src/redux/hooks/dispatch';
import Link from 'next/link';
import { registerUser } from '@/src/redux/slice/userSlice';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { AiOutlineEye, AiOutlineEyeInvisible } from '@/src/components/icon';
import { useState } from 'react';

const SignUp = () => {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);

    const validationSchema = Yup.object().shape({
        username: Yup.string().required('Username is required'),
        email: Yup.string().email().required('Email is required'),
        password: Yup.string().required('Password is required')
    });

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(validationSchema)
    });

    async function onSubmit(data: any) {
        const resultAction = await dispatch(registerUser(data));

        if (registerUser.fulfilled.match(resultAction)) {
            router.push('/');
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-dark">
            <div className="card w-full max-w-md bg-white dark:bg-dark rounded-lg shadow-lg p-6 space-y-4">
                <h4 className="text-center text-2xl font-semibold dark:text-white">Register</h4>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="form-group">
                        <label className="dark:text-white">Username</label>
                        <input 
                            type="text"
                            {...register('username')} 
                            className={`form-control w-full p-3 rounded-lg border bg-white text-slate-900 placeholder-slate-400 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 ${errors.username ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        />
                        {errors.username && <span className="text-red-500 text-sm">{errors.username?.message}</span>}
                    </div>
                    <div className="form-group">
                        <label className="dark:text-white">Email</label>
                        <input 
                            type="text"
                            {...register('email')} 
                            className={`form-control w-full p-3 rounded-lg border bg-white text-slate-900 placeholder-slate-400 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 ${errors.email ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        />
                        {errors.email && <span className="text-red-500 text-sm">{errors.email?.message}</span>}
                    </div>
                    <div className="form-group relative">
                        <label className="dark:text-white">Password</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            {...register('password')}
                            className={`form-control w-full p-3 rounded-lg border bg-white text-slate-900 placeholder-slate-400 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 ${errors.password ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        />
                        <div
                            className="absolute top-10 right-3 cursor-pointer text-slate-500"
                            onClick={() => setShowPassword(prev => !prev)}
                        >
                            {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                        </div>
                        {errors.password && <span className="text-red-500 text-sm">{errors.password?.message}</span>}
                    </div>
                    <div className="flex justify-between items-center">
                        <button
                            disabled={isSubmitting}
                            className="btn btn-primary w-full bg-gradient-to-r from-blue-700 to-teal-700 text-white py-2 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
                        >
                            {isSubmitting ? <span className="spinner-border spinner-border-sm mr-1"></span> : "Register"}
                        </button>
                    </div>
                    <div className="flex justify-center mt-4">
                        <Link href="/signin" className="text-blue-700 underline underline-offset-4 dark:text-blue-300">
                            Already have an account? Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignUp;

