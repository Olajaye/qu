"use client";
// Required since we’re using state, effects, etc.

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Gig } from "@/types/gig";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useMakeInquireyOnGigMutation } from "@/api/user";
import { toast } from "react-toastify";
import { setContactID } from "@/store/userSlice";
import { useRouter } from "next/navigation";

// Default set of questions (used if seller has no custom ones)
const defaultQuestions = [
  {
    question: "What is the scope of your project?",
    type: "textarea",
    required: true,
  },
  { question: "What is your estimated budget?", type: "text", required: false },
  {
    question: "What is your preferred timeline?",
    type: "text",
    required: false,
  },
  {
    question: "Any specific requirements or examples?",
    type: "textarea",
    required: false,
  },
];

type InquiryFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  service: Gig;
  freelancerName: string;
  freelancerId: string;
};

export default function InquiryFormModal({
  isOpen,
  onClose,
  service,
  freelancerName,
  freelancerId,
}: InquiryFormModalProps) {
  const [questions, setQuestions] = useState(defaultQuestions);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAppSelector((state) => state.user);
  const [makeInquirey, { isLoading }] = useMakeInquireyOnGigMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setQuestions(defaultQuestions);
    }
  }, [isOpen, service]);

  const handleInputChange = (question: string, value: string) => {
    setFormData((prev) => ({ ...prev, [question]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("You must be logged in to make an inquiry");
      return;
    }

    if (user._id === freelancerId) {
      toast.error("You trying to inquiry on your gig");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name: freelancerName,
      message: formData,
      freelancerId,
    };

    makeInquirey(payload)
      .unwrap()
      .then((res) => {
        toast.success("Inquiry sent successfully!");
        dispatch(setContactID(res.data._id));
        setIsSubmitting(false);
        router.replace("/messages");
      })
      .catch((error) => {
        toast.error(
          error?.data?.message || "Failed to send inquiry. Please try again."
        );
        setIsSubmitting(false);
      })
      .finally(() => {
        setIsSubmitting(false);
      });

    // try {
    //   console.log("Inquiry submitted:", {
    //     service: service?.title,
    //     buyer: user.full_name,
    //     responses: formData,
    //   });

    //   alert("Inquiry sent! (mock flow, no API call)");
    //   onClose();
    //   setFormData({});
    // } catch (error) {
    //   console.error("Failed to submit inquiry:", error);
    //   alert("There was an error sending your inquiry.");
    // } finally {
    //   setIsSubmitting(false);
    // }
  };

  // Render either an <Input> or <Textarea> depending on question type
  const renderField = (q: (typeof defaultQuestions)[0]) => {
    switch (q.type) {
      case "textarea":
        return (
          <Textarea
            id={q.question}
            value={formData[q.question] || ""}
            onChange={(e) => handleInputChange(q.question, e.target.value)}
            required={q.required}
            className="bg-gray-700 border-gray-600"
            placeholder="Your answer..."
          />
        );
      case "text":
      default:
        return (
          <Input
            id={q.question}
            value={formData[q.question] || ""}
            onChange={(e) => handleInputChange(q.question, e.target.value)}
            required={q.required}
            className="bg-gray-700 border-gray-600"
            placeholder="Your answer..."
          />
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle>Contact {service?.freelancer?.userName}</DialogTitle>
          <DialogDescription className="text-gray-400">
            Fill out this form to start a conversation about "{service?.title}".
          </DialogDescription>
        </DialogHeader>

        {/* Form with dynamic questions */}
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {questions.map((q, index) => (
            <div key={index} className="space-y-2">
              <Label htmlFor={q.question}>
                {q.question}
                {q.required && <span className="text-red-500 ml-1">*</span>}
              </Label>
              {renderField(q)}
            </div>
          ))}

          {/* Action buttons */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="bg-background text-indigo-950 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 rounded-xl"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send Inquiry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
