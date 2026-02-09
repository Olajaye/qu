"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, GripVertical, Save } from "lucide-react";

// ✅ Define allowed question types
type QuestionType = "text" | "textarea" | "select" | "checkbox";

// ✅ Define Question structure
interface Question {
  id: number;
  question: string;
  type: QuestionType;
  required: boolean;
  options: string[]; // always an array (empty for non-select/checkbox)
}

// Question type options (static)
const questionTypes = [
  { value: "text", label: "Short Text" },
  { value: "textarea", label: "Long Text" },
  { value: "select", label: "Multiple Choice" },
  { value: "checkbox", label: "Checkboxes" },
];

// ✅ Converted to Next.js with dummy data
export default function InquiryFormEditor({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  // Local form state (starts with dummy questions)
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 1,
      question: "What is the scope of your project?",
      type: "textarea",
      required: true,
      options: [],
    },
    {
      id: 2,
      question: "What is your estimated budget?",
      type: "text",
      required: true,
      options: [],
    },
    {
      id: 3,
      question: "What is your preferred timeline?",
      type: "text",
      required: false,
      options: [],
    },
    {
      id: 4,
      question: "Any specific requirements or examples?",
      type: "textarea",
      required: false,
      options: [],
    },
  ]);

  // Mock user (instead of fetching from API)
  const [user, setUser] = useState<{ id: number; name: string } | null>(null);

  // Simulate fetching user when modal opens (dummy only)
  useEffect(() => {
    if (isOpen) {
      // Instead of calling `User.me()` from API, we just set dummy user
      setUser({ id: 1, name: "Demo Seller" });
    }
  }, [isOpen]);

  // Add a new empty question
  const addQuestion = () => {
    const newId = Math.max(...questions.map((q) => q.id), 0) + 1;
    setQuestions([
      ...questions,
      { id: newId, question: "", type: "text", required: false, options: [] },
    ]);
  };

  // ✅ Strongly typed update function (field keys come from Question type)
  const updateQuestion = <K extends keyof Question>(
    id: number,
    field: K,
    value: Question[K]
  ) => {
    setQuestions(
      questions.map((q) =>
        q.id === id
          ? {
              ...q,
              [field]: value,
              // if type changes to non-option type → reset options
              ...(field === "type" && value !== "select" && value !== "checkbox"
                ? { options: [] }
                : {}),
            }
          : q
      )
    );
  };

  // Delete a question
  const deleteQuestion = (id: number) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  // Update option for select/checkbox type
  const updateOption = (
    questionId: number,
    optionIndex: number,
    value: string
  ) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((opt, idx) =>
                idx === optionIndex ? value : opt
              ),
            }
          : q
      )
    );
  };

  // Add a new option to select/checkbox
  const addOption = (questionId: number) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, options: [...q.options, ""] } : q
      )
    );
  };

  // Remove an option from select/checkbox
  const removeOption = (questionId: number, optionIndex: number) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? { ...q, options: q.options.filter((_, idx) => idx !== optionIndex) }
          : q
      )
    );
  };

  // Save form (dummy: just logs data instead of API call)
  const saveForm = () => {
    if (!user) return;

    const formData = {
      seller_id: user.id,
      custom_questions: questions.map(({ id, ...q }) => q),
    };

    console.log("✅ Dummy save:", formData);
    alert("Form saved successfully! (dummy mode)");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 text-gray-100 border-gray-700 max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">
            Customize Your Inquiry Form
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-gray-400 text-sm">
            Create custom questions that buyers will answer when they submit an
            inquiry to you.
          </p>

          {questions.map((question, index) => (
            <Card key={question.id} className="bg-gray-700 border-gray-600">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-2">
                    <GripVertical className="w-4 h-4 text-gray-400" />
                  </div>

                  <div className="flex-1 space-y-3">
                    {/* Question header */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-300">
                        Question {index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteQuestion(question.id)}
                        className="text-red-400 hover:text-red-300 h-8 w-8 p-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Question text */}
                    <Input
                      placeholder="Enter your question"
                      value={question.question}
                      onChange={(e) =>
                        updateQuestion(question.id, "question", e.target.value)
                      }
                      className="bg-gray-800 border-gray-500 text-white"
                    />

                    {/* Question type + required toggle */}
                    <div className="flex items-center space-x-3">
                      <Select
                        value={question.type}
                        onValueChange={(value) =>
                          updateQuestion(
                            question.id,
                            "type",
                            value as QuestionType
                          )
                        }
                      >
                        <SelectTrigger className="bg-gray-800 border-gray-500 w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 text-white border-gray-700">
                          {questionTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <label className="flex items-center space-x-2 text-sm">
                        <input
                          type="checkbox"
                          checked={question.required}
                          onChange={(e) =>
                            updateQuestion(
                              question.id,
                              "required",
                              e.target.checked
                            )
                          }
                          className="rounded bg-gray-700 border-gray-500"
                        />
                        <span className="text-gray-300">Required</span>
                      </label>
                    </div>

                    {/* Options for select/checkbox types */}
                    {(question.type === "select" ||
                      question.type === "checkbox") && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">
                          Options:
                        </label>
                        {question.options.map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className="flex items-center space-x-2"
                          >
                            <Input
                              placeholder={`Option ${optIndex + 1}`}
                              value={option}
                              onChange={(e) =>
                                updateOption(
                                  question.id,
                                  optIndex,
                                  e.target.value
                                )
                              }
                              className="bg-gray-800 border-gray-500 text-white"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                removeOption(question.id, optIndex)
                              }
                              className="text-red-400 hover:text-red-300 p-1 h-8 w-8"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addOption(question.id)}
                          className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Add Option
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add new question */}
          <Button
            variant="outline"
            onClick={addQuestion}
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Question
          </Button>

          {/* Footer actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-gray-600 text-gray-300 hover:bg-gray-700 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={saveForm}
              className="bg-indigo-600 hover:bg-indigo-700 rounded-xl"
            >
              <Save className="w-4 h-4 mr-2" /> Save Form
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
