"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// Types
export interface User {
  id: string;
  full_name: string;
  profile_picture_url?: string;
}

export interface CommentType {
  id: string;
  quip_id: string;
  author_id: string;
  author_name: string;
  author_profile_picture_url?: string;
  text: string;
  created_date: string;
  parent_comment_id?: string | null;
  replies?: CommentType[];
}

interface CommentItemProps {
  comment: CommentType;
  onReply: (comment: CommentType) => void;
  user?: User;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, onReply, user }) => (
  <div className="flex items-start space-x-3">
    <Avatar className="w-8 h-8 flex-shrink-0">
      <AvatarImage src={comment.author_profile_picture_url} />
      <AvatarFallback className="bg-gray-700">{comment.author_name?.charAt(0)}</AvatarFallback>
    </Avatar>
    <div className="flex-1">
      <div className="bg-gray-700 rounded-lg p-3">
        <div className="flex items-baseline space-x-2">
          <p className="font-semibold text-sm text-white">{comment.author_name}</p>
          <p className="text-xs text-gray-400">
            {comment.created_date
              ? formatDistanceToNow(new Date(comment.created_date), { addSuffix: true })
              : "just now"}
          </p>
        </div>
        <p className="text-gray-200 mt-1 whitespace-pre-wrap">{comment.text}</p>
      </div>
      {user && (
        <button
          onClick={() => onReply(comment)}
          className="mt-2 flex items-center space-x-1 text-xs text-gray-400 hover:text-indigo-400"
        >
          <MessageSquare className="w-3 h-3" />
          <span>Reply</span>
        </button>
      )}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-4 space-y-4 border-l-2 border-gray-600 pl-4">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} onReply={onReply} user={user} />
          ))}
        </div>
      )}
    </div>
  </div>
);

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  quip: { id: string; creator_id: string; creator_name: string } | null;
  user?: User;
}

export default function CommentsModal({ isOpen, onClose, quip, user }: CommentsModalProps) {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [commentText, setCommentText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [replyingTo, setReplyingTo] = useState<CommentType | null>(null);

  // Dummy initial comments
  const dummyComments: CommentType[] = [
    {
      id: "1",
      quip_id: quip?.id || "",
      author_id: "u1",
      author_name: "Alice",
      author_profile_picture_url: "",
      text: "This is a great quip!",
      created_date: new Date().toISOString(),
      replies: [
        {
          id: "2",
          quip_id: quip?.id || "",
          author_id: "u2",
          author_name: "Bob",
          author_profile_picture_url: "",
          text: "Totally agree!",
          created_date: new Date().toISOString(),
          parent_comment_id: "1",
          replies: [],
        },
      ],
    },
  ];

  useEffect(() => {
    if (isOpen && quip) {
      loadComments();
    }
    if (!isOpen) {
      setReplyingTo(null);
    }
  }, [isOpen, quip]);

  const loadComments = () => {
    setIsLoading(true);
    setTimeout(() => {
      setComments(dummyComments);
      setIsLoading(false);
    }, 500);
  };

  const handlePostComment = () => {
    if (!commentText.trim() || !user || !quip) return;

    const newComment: CommentType = {
      id: Math.random().toString(36).substr(2, 9),
      quip_id: quip.id,
      author_id: user.id,
      author_name: user.full_name,
      author_profile_picture_url: user.profile_picture_url,
      text: commentText.trim(),
      created_date: new Date().toISOString(),
      parent_comment_id: replyingTo ? replyingTo.id : null,
      replies: [],
    };

    if (replyingTo) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === replyingTo.id ? { ...c, replies: [newComment, ...(c.replies || [])] } : c
        )
      );
    } else {
      setComments((prev) => [newComment, ...prev]);
    }

    setCommentText("");
    setReplyingTo(null);
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-lg w-full h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b border-gray-700">
          <DialogTitle className="text-lg font-semibold">Comments</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {isLoading ? (
            <p className="text-gray-400 text-center">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-gray-400 text-center pt-8">No comments yet. Be the first!</p>
          ) : (
            comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} onReply={setReplyingTo} user={user} />
            ))
          )}
        </div>

        {user ? (
          <div className="p-4 border-t border-gray-700 bg-gray-800">
            {replyingTo && (
              <div className="text-xs text-gray-400 mb-2 flex justify-between items-center">
                <span>
                  Replying to <span className="font-semibold text-indigo-400">{replyingTo.author_name}</span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-gray-400 hover:text-white"
                  onClick={() => setReplyingTo(null)}
                >
                  Cancel
                </Button>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarImage src={user.profile_picture_url} />
                <AvatarFallback className="bg-gray-700">{user.full_name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handlePostComment();
                  }
                }}
                placeholder={replyingTo ? "Write your reply..." : "Add a comment..."}
                className="bg-gray-700 border-gray-600 text-white flex-1"
              />
              <Button
                onClick={handlePostComment}
                size="icon"
                disabled={!commentText.trim() || isLoading}
                className="bg-indigo-600 hover:bg-indigo-700 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 border-t border-gray-700">
            <p className="text-gray-400">Please log in to comment</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
