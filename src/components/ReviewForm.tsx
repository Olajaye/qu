"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "react-toastify";
import { useCreateGigReviewMutation } from "@/api/gig";

const reviewSchema = z.object({
  comment: z.string().min(5, "Comment must be at least 5 characters"),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export default function ReviewForm({
  id,
  handeleReview,
}: {
  id: string;
  handeleReview?: () => void;
}) {
  const [createReview, { isLoading }] = useCreateGigReviewMutation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
  });

  const onSubmitReview = (data: ReviewFormValues) => {
    if (!handeleReview) return;
    createReview({ body: { comment: data.comment }, gigId: id })
      .unwrap()
      .then((res) => {
        toast.success(res.message);
        handeleReview();
      })
      .catch((error) => {
        toast.error(error.data.message);
      });
  };

  const onSubmit = (data: ReviewFormValues) => {
    onSubmitReview(data);

    reset({ comment: "" });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl  p-6">
      {/* Comment */}
      <div className="mb-4">
        <textarea
          {...register("comment")}
          placeholder="Write your review here..."
          rows={4}
          className="w-full p-3 border border-gray-300 bg-transparent text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none "
        />
        {errors.comment && (
          <p className="text-red-500 text-sm mt-1">{errors.comment.message}</p>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200"
      >
        Submit Review
      </button>
    </form>
  );
}
