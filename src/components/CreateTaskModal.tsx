"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { useLazyGetMyGigsQuery } from "@/api/gig";
import { Gig } from "@/types/gig";
import { useCreateTaskMutation } from "@/api/user";
import { toast } from "react-toastify";

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  reFetchTask: () => void;
}

export function CreateTaskModal({
  isOpen,
  onClose,
  reFetchTask,
}: CreateTaskModalProps) {
  const [getMyGigs] = useLazyGetMyGigsQuery();
  const [date, setDate] = useState<Date | undefined>();
  const [offers, setOffers] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const [createTask] = useCreateTaskMutation();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    service: "",
    priority: "",
  });

  useEffect(() => {
    getMyGigs({})
      .unwrap()
      .then((res) => {
        setOffers(res.gigs);
        setLoading(false);
      })
      .catch((error) => {});
  }, []);

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!date) {
      return toast.error("date is required");
    }
    const payload = {
      title: formData.title,
      description: formData.description,
      service: formData.service,
      priority: formData.priority,
      endDate: date,
    };
    createTask(payload)
      .unwrap()
      .then((res) => {
        toast.success(res.message);
        reFetchTask();
        setFormData({
          title: "",
          description: "",
          service: "",
          priority: "",
        });
        setDate(undefined);
        onClose();
        console.log(res);
      });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-gray-900 text-white border border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Create New Task
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Add details to organize your work and track productivity.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Task Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="What needs to be done?"
              maxLength={100}
              className="bg-gray-800 border-gray-700"
            />
            <p className="text-xs text-gray-500 text-right">0/100 characters</p>
          </div>

          {/* Task Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Task Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Add more details about this task..."
              maxLength={500}
              className="bg-gray-800 border-gray-700"
            />
            <p className="text-xs text-gray-500 text-right">0/500 characters</p>
          </div>

          {/* Related Service */}
          <div className="space-y-2">
            <Label>Related Service (Optional)</Label>
            <Select
              value={formData.service}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  service: value,
                }))
              }
            >
              <SelectTrigger className="bg-gray-800 border-gray-700">
                <SelectValue placeholder="Link to an existing service" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 text-white border-gray-700">
                <SelectItem value={"None"} className="text-gray-100">
                  None
                </SelectItem>
                {offers &&
                  offers.map((cat) => (
                    <SelectItem
                      key={cat._id}
                      value={cat.title}
                      className="text-gray-100"
                    >
                      {cat.title.slice(0, 50)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Priority + Due Date */}
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label>Priority</Label>
              <Select
                defaultValue="medium"
                value={formData.priority}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    priority: value,
                  }))
                }
              >
                <SelectTrigger className="bg-gray-800 text-white border-gray-700">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 text-white border-gray-700">
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 space-y-2">
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-gray-800 border-gray-700 text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-gray-900 text-white border-gray-700">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Info Box */}
          <div className="p-3 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-400">
            <strong className="block text-white">Task Management</strong>
            Tasks help you organize your work and appear in your order queue
            alongside client orders. They don't affect your earnings or
            analytics but help track your productivity.
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} className="rounded-xl">
              Cancel
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">
              Create Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
