"use client";

import {
  useAcceptCustomOfferMutation,
  useRejectCustomOfferMutation,
} from "@/api/customOffer";
import DOMPurify from "dompurify";
import {
  useLazyGetProfileQuery,
  useLazyGetUserChatByIdQuery,
} from "@/api/user";
import CustomOfferModal from "@/components/CustomOfferModal";
import { useAppSelector } from "@/store/hooks";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Flag,
  Paperclip,
  Search,
  Send,
  Smile,
  Star,
  X,
  LucideIcon,
  ImageIcon,
  FileText,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  ChangeEvent,
  KeyboardEvent,
} from "react";
import { toast } from "react-toastify";
import { io, Socket } from "socket.io-client";

interface ContactsList {
  _id: string;
  firstName: string;
  lastName: string;
  userName?: string;
  read?: boolean;
  profilePicture?: string;
  bio?: string;
  isVerified?: boolean;
  lastMessage?: {
    content: string;
    timestamp: string;
  };
}

interface FileData {
  name: string;
  type: string;
  size: number;
  url: string;
}

interface Message {
  content?: string;
  customOffer?: {
    _id: string;
    gig: {
      _id: string;
      title: string;
      deliveryTime: number;
      gallery: { _id: string; type: "image" | "video"; url: string }[];
    };
    payment_type: "hourly" | "fixed"; // or string if other values allowed
    price: number;
    delivery_days: number;
    status: "pending" | "accepted" | "rejected" | "expired" | "completed";
  };
  receiver: {
    _id: string;
    email: string;
    profilePicture: string;
    userName: string;
  };
  sender: {
    _id: string;
    email: string;
    profilePicture: string;
    userName: string;
  };
  timestamp: string;
  __v?: number;
  _id: string;
  messageBy: string;
  file?: {
    _id: string;
    name: string;
    type: string;
    url: string;
    size: number;
  }[];
}

const uploadtoCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_PLOAD_NAME as string);
  data.append("cloud_name", process.env.NEXT_PUBLIC_UPLOAD_CODE as string);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${
      process.env.NEXT_PUBLIC_UPLOAD_CODE as string
    }/image/upload`,
    {
      method: "POST",
      body: data,
    }
  );

  return response.json();
};

const uploadVideotoCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_NAME as string);
  data.append("cloud_name", process.env.NEXT_PUBLIC_UPLOAD_CODE as string);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${
      process.env.NEXT_PUBLIC_UPLOAD_CODE as string
    }/video/upload`,
    {
      method: "POST",
      body: data,
    }
  );

  return response.json();
};

const uploadFileCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_NAME as string);
  data.append("cloud_name", process.env.NEXT_PUBLIC_UPLOAD_CODE as string);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${
      process.env.NEXT_PUBLIC_UPLOAD_CODE as string
    }/raw/upload`,
    {
      method: "POST",
      body: data,
    }
  );

  return response.json();
};
const Messages = () => {
  const { user, token, contactID } = useAppSelector((state) => state.user);
  const [getProfile, { isLoading: profileLoading }] = useLazyGetProfileQuery();
  const [getChat, { isLoading: chatLoading }] = useLazyGetUserChatByIdQuery();
  const [contactsList, setContactsList] = useState<ContactsList[]>([]);
  const [messageList, setMessageList] = useState<Message[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | undefined>(
    undefined
  );
  const [sendFileMessage, setSendFileMessage] = useState<
    | {
        name: string;
        type: string;
        size: number;
        url: string;
      }[]
    | undefined
  >();
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<FileData[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCustomOfferModal, setShowCustomOfferModal] = useState(false);
  const [update, setUpdate] = useState("");
  const [acceptCustomOffer] = useAcceptCustomOfferMutation();
  const [rejectCustomOffer] = useRejectCustomOfferMutation();
  const router = useRouter();

  // Initialize socket connection
  useEffect(() => {
    if (!token) return;

    const newSocket = io(process.env.NEXT_PUBLIC_BASE_URL, {
      auth: { token },
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on("connect", () => {
      console.log("Connected to socket");
    });

    newSocket.on("receiveMessage", async (message) => {
      if (!selectedContact) return;
      const res = await getChat(selectedContact).unwrap();
      setMessageList(res.messages);
    });

    newSocket.on("disconnect", () => {
      console.log("Disconnected from socket");
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token, selectedContact]);

  // Join chat room when contact is selected
  useEffect(() => {
    if (socket && selectedContact) {
      socket.emit("joinChat", selectedContact);
    }
  }, [socket, selectedContact]);

  // Load contacts list
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const res = await getProfile({}).unwrap();
        setContactsList(res.contactList);
        setSelectedContact(contactID ? contactID : res.contactList[0]._id);
      } catch (error) {
        console.error("Failed to fetch contacts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, []);

  // Load messages when contact is selected
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedContact) return;
      try {
        setLoading(true);
        const res = await getChat(selectedContact).unwrap();
        setMessageList(res.messages);
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [selectedContact, update]);

  const handleAcceptOffer = (offerId: string | undefined) => {
    if (!offerId) return;

    acceptCustomOffer(offerId)
      .unwrap()
      .then((res) => {
        toast.success(res.message);
        console.log(res.offer.gig);

        router.replace(`/service-details/${res.offer.gig}`);
      })
      .catch((err) => {
        toast.error(err.data.message);
      });

    setUpdate("accept");
  };

  const handleRejectOffer = (offerId: string | undefined) => {
    if (!offerId) return;

    rejectCustomOffer(offerId)
      .unwrap()
      .then((res) => {
        toast.success(res.message);
      })
      .catch((err) => {
        toast.error(err.data.message);
      });

    setUpdate("reject");
  };

  // Auto-scroll to bottom when messages change
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messageList, scrollToBottom]);

  // Send message handler
  const sendMessage = useCallback(() => {
    if (!socket || !newMessage.trim() || !selectedContact) {
      return;
    }

    const messageData = {
      receiverId: selectedContact,
      content: newMessage.trim(),
      file: sendFileMessage,
    };

    socket.emit("sendMessage", messageData);
    setNewMessage("");
    setSendFileMessage(undefined);
    setUploadedFiles([]);
  }, [socket, newMessage, selectedContact]);

  // Handle enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const activeContact = contactsList.find((c) => c._id === selectedContact);
  const filteredConversations = contactsList.filter(
    (conv) =>
      conv.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.userName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  // Emoji

  // Sample emojis
  const emojis: string[] = [
    "😀",
    "😂",
    "😍",
    "🤔",
    "😎",
    "👍",
    "❤️",
    "🔥",
    "🎉",
    "🙏",
  ];
  const handleEmojiSelect = (emoji: string): void => {
    setNewMessage(newMessage + emoji);
    setShowEmojiPicker(false);
  };

  const handleFileUpload = async (files: FileList | File[]): Promise<void> => {
    const fileData = Array.from(files);
    if (!files || files.length === 0) return;

    // Set loading state
    setIsLoading(true);

    const newFiles: FileData[] = [];
    const uploadPromises: Promise<void>[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      newFiles.push({
        name: file.name,
        type: file.type,
        size: file.size,
        url: URL.createObjectURL(file),
      });
    }

    try {
      newFiles.forEach((data, index) => {
        const file = fileData[index];
        const uploadPromise = (async () => {
          try {
            let URL;
            if (data.type.startsWith("image")) {
              URL = await uploadtoCloud(file as File, "data", "gig_image");
            } else if (data.type.startsWith("video")) {
              URL = await uploadVideotoCloud(file as File, "data", "gig_Vid");
            } else {
              URL = await uploadFileCloud(file as File, "data", "gig_Vid");
            }

            setSendFileMessage((prev = []) => [
              ...prev,
              {
                ...data,
                url: URL.url,
              },
            ]);
          } catch (error) {
            console.error("File upload failed:", error);
            // Optionally handle failed uploads (e.g., show error message)
          }
        })();

        uploadPromises.push(uploadPromise);
      });

      // Wait for all uploads to complete
      await Promise.all(uploadPromises);

      // Set new message after all uploads are completed
      setNewMessage(newFiles[0].name);
    } catch (error) {
      console.error("File upload process failed:", error);
    } finally {
      // Clear loading state regardless of success or failure
      setIsLoading(false);

      setUploadedFiles((prev) => [...prev, ...newFiles]);

      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };

  function linkify(text: string): string {
    const urlRegex = /(\bhttps?:\/\/[^\s]+)/g;
    return text.replace(
      urlRegex,
      (url) =>
        `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-500 underline">${url}</a>`
    );
  }

  const getFileIcon = (fileType: string): LucideIcon => {
    if (fileType.startsWith("image/")) return ImageIcon;
    return FileText;
  };

  const removeFile = (index: number): void => {
    const newFiles = [...uploadedFiles];
    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(newFiles[index].url);
    newFiles.splice(index, 1);
    setUploadedFiles(newFiles);
  };

  if (profileLoading) {
    return (
      <div className="h-[55vh] md:h-[70vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-[55vh] md:h-[83vh] ">
      <div className="flex">
        {/* Conversations Sidebar */}
        <div className="w-80 h-[55vh] md:h-[83vh] overflow-y-scroll hide-scrollbar border-r border-gray-600 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-600">
            <div className="flex items-center justify-between mb-4 mt-4">
              <Link
                href="/"
                className="text-white hover:text-gray-400-700 flex items-center"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </div>

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">All messages</h2>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-900 focus:border-transparent text-sm  text-white bg-gray-900/80"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-3 py-2">
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                ALL CONVERSATIONS
              </h3>
            </div>

            {filteredConversations.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No conversations found
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <button
                  key={conversation._id}
                  onClick={() => setSelectedContact(conversation._id)}
                  className={`w-full p-3 text-left hover:bg-gray-600 transition-colors ${
                    selectedContact === conversation._id
                      ? "bg-indigo-900 border-r-2 border-r-indigo-500"
                      : ""
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="relative flex-shrink-0 ">
                      <div className="w-10 h-10 rounded-full overflow-hidden">
                        {conversation.profilePicture ? (
                          <Image
                            src={conversation.profilePicture}
                            alt={`${conversation.firstName} ${conversation.lastName}`}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-300">
                            <span className="text-gray-600 font-semibold">
                              {conversation.firstName.charAt(0)}
                              {conversation.lastName?.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex-1  min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <p className="font-medium text-sm truncate text-white">
                            {conversation.firstName} {conversation.lastName}
                          </p>
                          {conversation.isVerified && (
                            <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 text-xs">✓</span>
                            </div>
                          )}
                        </div>
                        {conversation.lastMessage?.timestamp && (
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {formatTime(conversation.lastMessage.timestamp)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 truncate">
                        {conversation.lastMessage?.content}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex h-[55vh] md:h-[83vh]">
          {/* Main Chat */}
          <div className="flex-1 flex flex-col">
            {activeContact ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-600  sticky top-0 z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-10 h-10 rounded-full overflow-hidden"
                        onClick={() =>
                          router.push(
                            `/publicprofile?user_id=${activeContact?._id}`
                          )
                        }
                      >
                        {activeContact.profilePicture ? (
                          <Image
                            src={activeContact.profilePicture}
                            alt={`${activeContact.firstName} ${activeContact.lastName}`}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-300">
                            <span className="text-gray-600">
                              {activeContact.firstName.charAt(0)}
                              {activeContact.lastName.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3
                          onClick={() =>
                            router.push(
                              `/publicprofile?user_id=${activeContact?._id}`
                            )
                          }
                          className="font-semibold text-white cursor-pointer"
                        >
                          {activeContact.firstName} {activeContact.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {activeContact.bio || "No bio available"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg">
                        <Flag className="h-5 w-5 text-gray-600" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg">
                        <Star className="h-5 w-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                {chatLoading ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="h-[40vh] flex items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1  overflow-y-scroll hide-scrollbar p-4 space-y-4">
                    {messageList.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">
                          No messages yet. Start the conversation!
                        </p>
                      </div>
                    ) : (
                      messageList.map((message) => {
                        const isCurrentUser = message.sender._id === user?._id;
                        const formattedTime = formatTime(message.timestamp);
                        const hasFiles =
                          message.file && message.file.length > 0;

                        return (
                          <div
                            key={message._id || Math.random()}
                            className={`flex ${
                              isCurrentUser ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div className="flex items-start space-x-3 max-w-2xl">
                              {!isCurrentUser && (
                                <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                                  {message.sender.profilePicture ? (
                                    <Image
                                      src={message.sender.profilePicture}
                                      alt={message.sender.userName || "User"}
                                      width={32}
                                      height={32}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-300">
                                      <span className="text-xs">
                                        {message.sender.userName?.charAt(0) ||
                                          "U"}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )}
                              <div
                                className={`px-4  py-2 rounded-lg ${
                                  isCurrentUser
                                    ? message.content
                                      ? "bg-indigo-600 text-white rounded-xl"
                                      : "bg-gray-800 text-black rounded-xl shadow-2xs"
                                    : "bg-gray-800 text-white rounded-xl shadow-2x"
                                }`}
                              >
                                {message.content ? (
                                  <>
                                    <p
                                      className="text-sm whitespace-pre-line"
                                      dangerouslySetInnerHTML={{
                                        __html: DOMPurify.sanitize(
                                          linkify(message.content)
                                        ),
                                      }}
                                    ></p>
                                    <div>
                                      {hasFiles && (
                                        <div className="mb-2">
                                          {message.file &&
                                            message.file.map((file) => (
                                              <div
                                                key={file._id}
                                                className="flex items-center bg-black bg-opacity-20 rounded-lg p-2 mb-1"
                                              >
                                                <div className="flex-1 truncate mr-2">
                                                  <p className="text-xs font-medium truncate">
                                                    {file.name}
                                                  </p>
                                                  <p className="text-xs opacity-70">
                                                    {(file.size / 1024).toFixed(
                                                      1
                                                    )}{" "}
                                                    KB
                                                  </p>
                                                </div>
                                                <a
                                                  href={file.url}
                                                  download={file.name}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="bg-blue-500 hover:bg-blue-600 text-white p-1 rounded text-xs flex items-center justify-center"
                                                  title="Download file"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-4 w-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                  >
                                                    <path
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      strokeWidth={2}
                                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                    />
                                                  </svg>
                                                </a>
                                              </div>
                                            ))}
                                        </div>
                                      )}
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    {
                                      <div className="">
                                        <div className="bg-transparent shadow-lg rounded-xl overflow-hidden max-w-md border border-[#9233e9]">
                                          {/* Media Grid */}
                                          {message.customOffer &&
                                            !hasFiles &&
                                            message.customOffer.gig.gallery
                                              .length > 0 && (
                                              <div className="grid grid-cols-1 gap-2 p-2">
                                                {message.customOffer.gig.gallery.map(
                                                  (media: any, i: number) => (
                                                    <div
                                                      key={i}
                                                      className="aspect-square h-40 w-full  rounded-xl overflow-hidden   flex items-center justify-center"
                                                    >
                                                      {media.type ===
                                                      "video" ? (
                                                        <video
                                                          controls
                                                          className="h-40 w-full object-cover rounded-xl hover:scale-105 transition-transform"
                                                        >
                                                          <source
                                                            src={media.url}
                                                            type="video/mp4"
                                                          />
                                                          Your browser does not
                                                          support the video tag.
                                                        </video>
                                                      ) : (
                                                        <img
                                                          src={media.url}
                                                          alt="Gig media"
                                                          className="h-40 w-full object-cover rounded-xl hover:scale-105 transition-transform"
                                                        />
                                                      )}
                                                    </div>
                                                  )
                                                )}
                                              </div>
                                            )}

                                          {/* Details Section */}
                                          <div className="p-6">
                                            <h2 className="text-xl font-bold text-gray-100 mb-3 truncate">
                                              {message?.customOffer?.gig
                                                ?.title || "Custom Offer"}
                                            </h2>

                                            <div className="space-y-2">
                                              <div className="flex justify-between">
                                                <span className="text-sm font-medium text-gray-400">
                                                  Price:
                                                </span>
                                                <span className="text-sm font-semibold text-gray-400">
                                                  $
                                                  {message?.customOffer?.price?.toLocaleString()}
                                                </span>
                                              </div>

                                              <div className="flex justify-between">
                                                <span className="text-sm font-medium text-gray-400">
                                                  Payment Type:
                                                </span>
                                                <span className="text-sm font-semibold text-gray-400 capitalize">
                                                  {
                                                    message?.customOffer
                                                      ?.payment_type
                                                  }
                                                </span>
                                              </div>

                                              <div className="flex justify-between">
                                                <span className="text-sm font-medium text-gray-400">
                                                  Delivery Time:
                                                </span>
                                                <span className="text-sm font-semibold text-gray-400">
                                                  {
                                                    message?.customOffer
                                                      ?.delivery_days
                                                  }{" "}
                                                  days
                                                </span>
                                              </div>
                                            </div>
                                          </div>

                                          {!isCurrentUser ? (
                                            message?.customOffer?.status ===
                                            "pending" ? (
                                              <div className="px-6 py-2 flex space-x-3  border-t border-[#9233e9]">
                                                <button
                                                  onClick={() =>
                                                    handleAcceptOffer(
                                                      message?.customOffer?._id
                                                    )
                                                  }
                                                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1 px-2 rounded-xl font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                                                >
                                                  Accept Offer
                                                </button>
                                                <button
                                                  onClick={() =>
                                                    handleRejectOffer(
                                                      message?.customOffer?._id
                                                    )
                                                  }
                                                  className="flex-1 bg-white hover:bg-gray-50 text-gray-800 py-1 px-2 rounded-xl font-medium border border-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                                                >
                                                  Reject Offer
                                                </button>
                                              </div>
                                            ) : message?.customOffer?.status ===
                                              "accepted" ? (
                                              <div className="px-6 py-2  border-t border-[#9233e9]">
                                                <button className="flex-1 w-full rounded-xl bg-green-600 hover:bg-green-700 text-white py-1 px-2 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2">
                                                  Offer Accepted
                                                </button>
                                              </div>
                                            ) : message?.customOffer?.status ===
                                              "rejected" ? (
                                              <div className="px-6 py-2  border-t border-gray-100">
                                                <button className="flex-1 w-full bg-red-600 hover:bg-red-700 text-white py-1 px-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                                                  Offer Rejected
                                                </button>
                                              </div>
                                            ) : (
                                              <div className="px-6 py-2  border-t border-gray-100">
                                                <button className="flex-1 w-full bg-yellow-600 hover:bg-yellow-700 text-white py-1 px-2 rounded-xl font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2">
                                                  {message?.customOffer?.status}
                                                </button>
                                              </div>
                                            )
                                          ) : null}
                                        </div>
                                      </div>
                                    }
                                  </>
                                )}
                                <p className="text-xs mt-1 text-gray-400 opacity-70">
                                  {formattedTime}
                                </p>
                                <div ref={messagesEndRef} />
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* File Preview */}
                {isLoading ? (
                  <div>Loading</div>
                ) : (
                  uploadedFiles.length > 0 && (
                    <div className="px-4 py-2 border-t border-gray-700 bg-gray-800">
                      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                        {uploadedFiles.map((file, index) => {
                          const FileIcon = getFileIcon(file.type);
                          return (
                            <div key={index} className="relative flex-shrink-0">
                              <div className="bg-gray-700 rounded-lg p-2 flex items-center w-40">
                                <FileIcon className="h-5 w-5 mr-2 text-indigo-400" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs truncate">
                                    {file.name}
                                  </p>
                                  <p className="text-xs text-gray-400">
                                    {formatFileSize(file.size)}
                                  </p>
                                </div>
                                <button
                                  onClick={() => removeFile(index)}
                                  className="text-gray-400 hover:text-white ml-2"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div ref={messagesEndRef} />
                    </div>
                  )
                )}

                {/* Message Input */}
                <div className="p-4 border-t border-gray-600  sticky bottom-0">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      {/* Emoji Picker Button */}
                      <div className="relative">
                        <button
                          className="p-2 rounded-lg hover:bg-gray-700"
                          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        >
                          <Smile className="h-5 w-5 text-gray-400" />
                        </button>

                        {/* Emoji Picker */}
                        {showEmojiPicker && (
                          <div className="absolute bottom-full mb-2 bg-gray-800 rounded-lg p-2 shadow-lg z-10 w-60">
                            <div className="grid grid-cols-8 gap-1">
                              {emojis.map((emoji, index) => (
                                <button
                                  key={index}
                                  className="p-1 hover:bg-gray-700 rounded text-xl"
                                  onClick={() => handleEmojiSelect(emoji)}
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* File Upload Button */}
                      <button
                        className="p-2 rounded-lg hover:bg-gray-700"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Paperclip className="h-5 w-5 text-gray-400" />
                      </button>

                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileUpload(e.target.files!)}
                        className="hidden"
                        multiple
                      />
                    </div>

                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2 border border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-500 focus:outline-none bg-transparent text-white"
                      disabled={!selectedContact}
                    />

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowCustomOfferModal(true)}
                        className="px-4 py-2 bg-gray-600 text-white    rounded-xl hover:bg-gray-500 font-medium text-sm"
                        disabled={!selectedContact}
                      >
                        Create an Offer
                      </button>
                      <button
                        onClick={sendMessage}
                        disabled={
                          (!newMessage.trim() && uploadedFiles.length === 0) ||
                          !selectedContact ||
                          loading
                        }
                        className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <p className="text-lg font-medium">Select a conversation</p>
                  <p className="text-sm mt-1">
                    Choose a conversation to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Custom Offer Modal */}
      {showCustomOfferModal && activeContact && (
        <CustomOfferModal
          isOpen={showCustomOfferModal}
          socket={socket}
          onClose={() => setShowCustomOfferModal(false)}
          recipientId={activeContact._id}
          recipientName={activeContact.firstName}
        />
      )}
    </div>
  );
};

export default Messages;
