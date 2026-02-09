import Link from "next/link";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle } from "lucide-react";
import { User } from "@/store/userSlice";

interface UserCardProps {
  user: User;
}

//src/app/(pages)/publicprofile

export default function UserCard({ user }: UserCardProps) {
  return (
    <Link href={`/publicprofile?user_id=${user._id}`} className="group">
      <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700/50 hover:border-purple-600 transition-all duration-300 h-full transform hover:-translate-y-1">
        <CardContent className="p-4 flex flex-col items-center text-center">
          <Avatar className="w-20 h-20 mb-4 border-2 border-purple-500 group-hover:border-indigo-400 transition-colors">
            <AvatarImage src={user.profilePicture} alt={user.userName} />
            <AvatarFallback className="bg-gray-600 text-lg">
              {user.userName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex items-center gap-1">
            <p className="font-bold text-white text-lg truncate">
              {user.firstName} {user.lastName}
            </p>
            {user.firstName && (
              <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0" />
            )}
          </div>
          <p className="text-sm text-gray-400 line-clamp-2 h-10 mt-1">
            {"Creator on Quewd"}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
