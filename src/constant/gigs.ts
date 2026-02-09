// import { Gig } from "@/types/index";

// const getCategoryIcon = (categoryId: string) => {
//   const icons: Record<string, string> = {
//     spokesperson: "🎤",
//     ugc: "📱",
//     acting: "🎭",
//     scriptwriting: "✍️",
//     "short-form-editing": "📹",
//     "long-form-editing": "🎬",
//     "ad-editing": "📺",
//     "cinematic-editing": "🎥",
//     "organic-editing": "🌿",
//     "vsl-editing": "💰",
//     "ai-avatar-licensing": "🤖",
//   };
//   return icons[categoryId] || "🎯";
// };

// // High-performing gigs ordered by performance metrics
// const topPerformingGigs: Gig[] = [
//   {
//     _id: "gig-1",
//     freelancer_id: "seller-1",
//     title: "I will create a professional spokesperson video for your brand",
//     description:
//       "Professional spokesperson with 5+ years experience in corporate communications. I'll deliver a high-quality video that represents your brand perfectly with professional lighting, clear audio, and engaging delivery.",
//     category: "spokesperson",
//     price: 15000, // $150
//     delivery_time: 3,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image: "/create-a-presenter-spokesperson-video-for-you.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438417/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/professional-spokesperson-video.png",
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438418/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/spokesperson-video-creation.png",
//     ],
//     active: true,
//     created_at: "2025-01-15T10:00:00Z",
//     updated_at: "2025-01-15T10:00:00Z",
//     freelancer: {
//       _id: "seller-1",
//       user_id: "seller-1",
//       userName: "SarahSpokesperson",
//       profilePicture:
//         "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Professional spokesperson with 5+ years experience",
//       rating: 4.9,
//       total_reviews: 127,
//       total_orders: 156,
//       verified: true,
//       category: "spokesperson",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-5",
//     freelancer_id: "seller-5",
//     title: "I will create cinematic video edits for your brand",
//     description:
//       "Cinematic video editor with a passion for storytelling through visuals. I specialize in creating high-end, movie-quality edits with color grading, motion graphics, and seamless transitions.",
//     category: "cinematic-editing",
//     price: 25000, // $250
//     delivery_time: 7,
//     revisions: 3,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image: "/create-a-green-screen-female-spokesperson-video.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438419/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/cinematic-video-editing.png",
//     ],
//     active: true,
//     created_at: "2025-01-11T11:45:00Z",
//     updated_at: "2025-01-11T11:45:00Z",
//     freelancer: {
//       _id: "seller-5",
//       user_id: "seller-5",
//       username: "CinematicJordan",
//       profilePicture:
//         "https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Cinematic video editor creating movie-quality content",
//       rating: 4.9,
//       total_reviews: 78,
//       total_orders: 92,
//       verified: true,
//       category: "cinematic-editing",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-3",
//     freelancer_id: "seller-3",
//     title: "I will create authentic UGC videos for your product or service",
//     description:
//       "Authentic UGC creator who makes content that doesn't look like ads. I'll create genuine, relatable videos that showcase your product naturally and drive real engagement.",
//     category: "ugc",
//     price: 12000, // $120
//     delivery_time: 4,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image: "/create-you-viral-ad-for-meta-and-tiktok.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438420/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/ugc-video-content.png",
//     ],
//     active: true,
//     created_at: "2025-01-13T09:15:00Z",
//     updated_at: "2025-01-13T09:15:00Z",
//     freelancer: {
//       _id: "seller-3",
//       user_id: "seller-3",
//       username: "AuthenticEmma",
//       profilePicture:
//         "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "UGC creator specializing in authentic, relatable content",
//       rating: 4.7,
//       total_reviews: 64,
//       total_orders: 78,
//       verified: true,
//       category: "ugc",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-4",
//     freelancer_id: "seller-4",
//     title: "I will write compelling scripts for your video content",
//     description:
//       "Professional scriptwriter with experience in advertising, corporate videos, and social media content. I'll craft engaging scripts that capture your audience's attention and drive action.",
//     category: "scriptwriting",
//     price: 8500, // $85
//     delivery_time: 3,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image:
//       "/make-a-podcast-style-spokesperson-video-for-social-media.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438421/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/script-writing-service.png",
//     ],
//     active: true,
//     created_at: "2025-01-12T14:20:00Z",
//     updated_at: "2025-01-12T14:20:00Z",
//     freelancer: {
//       _id: "seller-4",
//       user_id: "seller-4",
//       username: "ScriptMasterAlex",
//       profilePicture:
//         "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Professional scriptwriter specializing in video content",
//       rating: 4.6,
//       total_reviews: 45,
//       total_orders: 67,
//       verified: true,
//       category: "scriptwriting",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },

// ];

// // Add 6 more gigs to make 12 total
// const additionalGigs: Gig[] = [
//   {
//     _id: "gig-7",
//     freelancer_id: "seller-7",
//     title:
//       "I will create professional VSL videos that convert viewers to buyers",
//     description:
//       "Video Sales Letter specialist with proven track record of creating high-converting sales videos. I understand psychology, persuasion, and what makes people buy. Perfect for product launches and sales funnels.",
//     category: "vsl-editing",
//     price: 35000, // $350
//     delivery_time: 7,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image: "/produce-a-vsl-video-sales-letter-that-really-sells.png",
//     featuredtwo_image:
//       "/create-high-converting-vsl-video-sales-letter-or-sales-video.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438424/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/vsl-video-creation.png",
//     ],
//     active: true,
//     created_at: "2025-01-09T16:20:00Z",
//     updated_at: "2025-01-09T16:20:00Z",
//     freelancer: {
//       _id: "seller-7",
//       user_id: "seller-7",
//       username: "VSLMasterRyan",
//       profilePicture:
//         "https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "VSL specialist creating high-converting sales videos",
//       rating: 4.9,
//       total_reviews: 94,
//       total_orders: 118,
//       verified: true,
//       category: "vsl-editing",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-8",
//     freelancer_id: "seller-8",
//     title: "I will license my AI avatar for your video content creation",
//     description:
//       "High-quality AI avatar licensing for consistent brand representation. Perfect for businesses wanting a professional spokesperson without the ongoing costs. Multiple languages and emotions available.",
//     category: "ai-avatar-licensing",
//     price: 50000, // $500
//     delivery_time: 1,
//     revisions: 1,
//     usage_rights: "Extended commercial license",
//     tips_enabled: true,
//     featured_image:
//       "/present-your-vsl-video-sales-letter-and-skyrocket-sales.png",
//     featuredtwo_image:
//       "/edit-your-vsl-video-sales-letter-to-maximize-your-conversions.png.jpeg",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438425/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/ai-avatar-licensing.png",
//     ],
//     active: true,
//     created_at: "2025-01-08T12:45:00Z",
//     updated_at: "2025-01-08T12:45:00Z",
//     freelancer: {
//       _id: "seller-8",
//       user_id: "seller-8",
//       username: "AIAvatarTech",
//       profilePicture:
//         "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "AI avatar technology specialist for modern businesses",
//       rating: 4.6,
//       total_reviews: 32,
//       total_orders: 45,
//       verified: true,
//       category: "ai-avatar-licensing",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-9",
//     freelancer_id: "seller-9",
//     title: "I will edit organic-style videos that feel natural and authentic",
//     description:
//       "Organic video editing specialist who creates content that doesn't feel like advertising. Perfect for brands wanting to connect authentically with their audience through natural-looking video content.",
//     category: "organic-editing",
//     price: 9500, // $95
//     delivery_time: 4,
//     revisions: 3,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image:
//       "/create-high-converting-vsl-video-sales-letter-or-sales-video.png",
//     featuredtwo_image: "/create-a-podcast-style-video.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438426/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/organic-video-editing.png",
//     ],
//     active: true,
//     created_at: "2025-01-07T09:30:00Z",
//     updated_at: "2025-01-07T09:30:00Z",
//     freelancer: {
//       _id: "seller-9",
//       user_id: "seller-9",
//       username: "OrganicOlivia",
//       profilePicture:
//         "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Organic video editor creating natural, authentic content",
//       rating: 4.7,
//       total_reviews: 71,
//       total_orders: 89,
//       verified: true,
//       category: "organic-editing",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-10",
//     freelancer_id: "seller-10",
//     title: "I will create high-impact advertising video edits that drive sales",
//     description:
//       "Advertising video specialist with experience in direct response marketing. I create video ads that grab attention, build desire, and drive action. Perfect for Facebook ads, YouTube ads, and sales campaigns.",
//     category: "ad-editing",
//     price: 22000, // $220
//     delivery_time: 5,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image:
//       "/edit-your-vsl-video-sales-letter-to-maximize-your-conversions.png.jpeg",
//     featuredtwo_image: "/do-a-professional-youtube-video-editing-in-24h.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438427/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/advertising-video-creation.png",
//     ],
//     active: true,
//     created_at: "2025-01-06T14:15:00Z",
//     updated_at: "2025-01-06T14:15:00Z",
//     freelancer: {
//       _id: "seller-10",
//       user_id: "seller-10",
//       username: "AdMasterDavid",
//       profilePicture:
//         "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Advertising video specialist driving sales through video",
//       rating: 4.8,
//       total_reviews: 103,
//       total_orders: 127,
//       verified: true,
//       category: "ad-editing",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-11",
//     freelancer_id: "seller-11",
//     title:
//       "I will create professional long-form video content for YouTube and courses",
//     description:
//       "Long-form video editor specializing in educational content, tutorials, and YouTube videos. I create engaging content that keeps viewers watching with smooth pacing, graphics, and professional polish.",
//     category: "long-form-editing",
//     price: 18500, // $185
//     delivery_time: 6,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image: "/create-a-podcast-style-video.png",
//     featuredtwo_image: "/record-whatever-you-want-me-to-say-on-camera.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438428/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/long-form-video-content.png",
//     ],
//     active: true,
//     created_at: "2025-01-05T11:00:00Z",
//     updated_at: "2025-01-05T11:00:00Z",
//     freelancer: {
//       _id: "seller-11",
//       user_id: "seller-11",
//       username: "LongFormLisa",
//       profilePicture:
//         "https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Long-form video editor for YouTube and educational content",
//       rating: 4.6,
//       total_reviews: 58,
//       total_orders: 74,
//       verified: true,
//       category: "long-form-editing",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "gig-12",
//     freelancer_id: "seller-12",
//     title: "I will provide versatile acting performances for any video project",
//     description:
//       "Professional actor with theater background and commercial experience. I bring characters to life with authentic performances, whether you need dramatic, comedic, or corporate acting for your video projects.",
//     category: "acting",
//     price: 16500, // $165
//     delivery_time: 4,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image: "/record-whatever-you-want-me-to-say-on-camera.png",
//     featuredtwo_image:
//       "/create-vertical-ugc-video-content-for-tiktok-reels-youtube.png",
//     gallery_images: [
//       "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438429/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/versatile-acting-performance.png",
//     ],
//     active: true,
//     created_at: "2025-01-04T13:30:00Z",
//     updated_at: "2025-01-04T13:30:00Z",
//     freelancer: {
//       _id: "seller-12",
//       user_id: "seller-12",
//       username: "VersatileVictoria",
//       profilePicture:
//         "https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Professional actor bringing characters to life on screen",
//       rating: 4.7,
//       total_reviews: 67,
//       total_orders: 85,
//       verified: true,
//       category: "acting",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
// ];

// // TEST OFFER - Easy to find for testing order requirements
// const testOffer: Gig = {
//   _id: "test-offer-requirements",
//   freelancer_id: "test-seller",
//   title:
//     "🧪 TEST: Get a professional spokesperson video (Test Order Requirements)",
//   description:
//     "This is a test offer to demonstrate the order requirements system. After you place this order, you'll be taken through the 3-step process:\n\nSTEP 1: Fill out order requirements\nSTEP 2: Seller reviews your answers\nSTEP 3: Work begins\n\nThis offer includes comprehensive requirements similar to real Fiverr gigs to test the full flow.",
//   category: "spokesperson",
//   price: 1000, // $10 for easy testing
//   delivery_time: 3,
//   revisions: 2,
//   usage_rights: "Commercial use included",
//   tips_enabled: true,
//   featured_image:
//     "/record-a-dynamic-spokesperson-video-and-be-your-professional-actor.png.jpeg",
//   gallery_images: [
//     "https://fiverr-res.cloudinary.com/videos/t_main1,q_auto,f_auto/gigs2/116438430/original/d4f3c5b5c5f5c5b5c5f5c5b5c5f5c5b5c5f5c5b5/test-spokesperson-demo.png",
//   ],
//   active: true,
//   created_at: "2025-01-17T10:00:00Z",
//   updated_at: "2025-01-17T10:00:00Z",
//   order_requirements: [
//     {
//       id: "req_script",
//       type: "text",
//       question:
//         "Please include the script! Please double-check that the word count matches what was ordered. (Google Drive Link Preferred)",
//       description:
//         "Provide your complete script or a Google Drive link to the script file.",
//       required: true,
//       order_index: 0,
//     },
//     {
//       id: "req_presentation",
//       type: "multiple_choice",
//       question:
//         "Check all that apply to the way this video should be presented and comment on the above question if you've got anything else to mention.",
//       options: ["Natural", "Funny", "Serious", "Energetic", "Neutral"],
//       required: true,
//       order_index: 1,
//     },
//     {
//       id: "req_microphone",
//       type: "multiple_choice",
//       question:
//         "I sometimes use a microphone in the shot if it can help with the audio quality of the specific setting. Is it OK if the mic shows in the shot?",
//       options: ["Yes", "No"],
//       required: true,
//       order_index: 2,
//     },
//     {
//       id: "req_orientation",
//       type: "multiple_choice",
//       question:
//         "Video Orientation (extra charges apply for multiple orientations)",
//       description:
//         "16:9 - Standard Horizontal (Youtube or Website), 9:16 - Vertical (Instagram Reels, Tiktok, Shorts), 4:5 - Portrait (Facebook, Instagram), 1:1 - Square (other)",
//       options: [
//         "16:9 - Standard Horizontal (Youtube or Website)",
//         "9:16 - Vertical (Instagram Reels, Tiktok, Shorts)",
//         "4:5 - Portrait (Facebook, Instagram)",
//         "1:1 - Square (other)",
//       ],
//       required: true,
//       order_index: 3,
//     },
//     {
//       id: "req_captions",
//       type: "multiple_choice",
//       question:
//         "Do you want captions on your final edit? (If you ordered RAW this is not applicable)",
//       options: ["Yes", "No", "I ordered RAW Footage"],
//       required: true,
//       order_index: 4,
//     },
//     {
//       id: "req_platform",
//       type: "text",
//       question:
//         "What is your main platform? (Example: Could be your website, YouTube, Instagram, Tiktok etc)",
//       required: true,
//       order_index: 5,
//     },
//     {
//       id: "req_important_note",
//       type: "text",
//       question: "IMPORTANT - PLEASE READ BEFORE SUBMITTING REQUIREMENTS",
//       description:
//         'All info provided (script, service/product details, names, dates, orientations, etc.) is accurate. Revisions due to incorrect or missing info may result in extra charges. Type "All information is accurate" to confirm.',
//       required: true,
//       order_index: 6,
//     },
//   ],
//   freelancer: {
//     _id: "test-seller",
//     user_id: "test-seller",
//     username: "TestSeller_Demo",
//     profilePicture:
//       "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150",
//     bio: "Test seller account for demonstrating order requirements flow",
//     rating: 5.0,
//     total_reviews: 999,
//     total_orders: 999,
//     verified: true,
//     category: "spokesperson",
//     invite_code: null,
//     invite_bonus_expires_at: null,
//     status: "approved",
//     created_at: "2025-01-01T00:00:00Z",
//     updated_at: "2025-01-01T00:00:00Z",
//   },
// };

// // Dummy data matching Browse page
// const dummyGigs: Gig[] = [
//   {
//     _id: "gig-1",
//     freelancer_id: "seller-1",
//     title: "I will be your professional spokesperson video actor",
//     description:
//       "Professional spokesperson with 5+ years experience in corporate communications. I'll deliver a high-quality video that represents your brand perfectly with professional lighting, clear audio, and engaging delivery.\n\nWhat you get:\n• Professional 4K video recording\n• Multiple takes and angles\n• Professional lighting setup\n• Clear, crisp audio\n• Teleprompter for script delivery\n• Green screen available\n• Fast 3-day delivery\n\nPerfect for:\n• Product launches\n• Company announcements\n• Marketing campaigns\n• Training videos\n• Corporate communications\n\nI've worked with over 150 companies including Fortune 500 brands. My videos have generated millions of views and helped businesses increase their conversion rates by up to 40%.",
//     category: "spokesperson",
//     price: 15000, // $150
//     delivery_time: 2,
//     revisions: 1,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image:
//       "https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=800",
//     gallery_images: [
//       "https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=800",
//       "https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=800",
//       "https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=800",
//     ],
//     active: true,
//     created_at: "2025-01-15T10:00:00Z",
//     updated_at: "2025-01-15T10:00:00Z",
//     freelancer: {
//       _id: "seller-1",
//       user_id: "seller-1",
//       username: "Ericgrundhoefer",
//       profilePicture:
//         "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Professional spokesperson with 5+ years experience in corporate communications. I specialize in creating engaging video content that converts viewers into customers.",
//       rating: 5.0,
//       total_reviews: 198,
//       total_orders: 156,
//       verified: true,
//       category: "spokesperson",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
//   {
//     _id: "test-offer-requirements",
//     freelancer_id: "test-seller",
//     title:
//       "🧪 TEST: I will create a professional spokesperson video (Test Order Requirements)",
//     description:
//       "This is a test offer to demonstrate the order requirements system. After you place this order, you'll be taken through the 3-step process:\n\nSTEP 1: Fill out order requirements\nSTEP 2: Seller reviews your answers\nSTEP 3: Work begins\n\nThis offer includes comprehensive requirements similar to real Fiverr gigs to test the full flow.\n\nWhat you get:\n• Professional 4K video recording\n• Multiple takes and angles\n• Professional lighting setup\n• Clear, crisp audio\n• Teleprompter for script delivery\n• Green screen available\n• Fast 3-day delivery\n\nPerfect for testing the order requirements system!",
//     category: "spokesperson",
//     price: 1000, // $10 for easy testing
//     delivery_time: 3,
//     revisions: 2,
//     usage_rights: "Commercial use included",
//     tips_enabled: true,
//     featured_image:
//       "https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=800",
//     gallery_images: [
//       "https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=800",
//       "https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=800",
//     ],
//     active: true,
//     created_at: "2025-01-17T10:00:00Z",
//     updated_at: "2025-01-17T10:00:00Z",
//     order_requirements: [
//       {
//         id: "req_script",
//         type: "text",
//         question:
//           "Please include the script! Please double-check that the word count matches what was ordered. (Google Drive Link Preferred)",
//         description:
//           "Provide your complete script or a Google Drive link to the script file.",
//         required: true,
//         order_index: 0,
//       },
//       {
//         id: "req_presentation",
//         type: "multiple_choice",
//         question:
//           "Check all that apply to the way this video should be presented and comment on the above question if you've got anything else to mention.",
//         options: ["Natural", "Funny", "Serious", "Energetic", "Neutral"],
//         required: true,
//         order_index: 1,
//       },
//       {
//         id: "req_microphone",
//         type: "multiple_choice",
//         question:
//           "I sometimes use a microphone in the shot if it can help with the audio quality of the specific setting. Is it OK if the mic shows in the shot?",
//         options: ["Yes", "No"],
//         required: true,
//         order_index: 2,
//       },
//       {
//         id: "req_orientation",
//         type: "multiple_choice",
//         question:
//           "Video Orientation (extra charges apply for multiple orientations)",
//         description:
//           "16:9 - Standard Horizontal (Youtube or Website), 9:16 - Vertical (Instagram Reels, Tiktok, Shorts), 4:5 - Portrait (Facebook, Instagram), 1:1 - Square (other)",
//         options: [
//           "16:9 - Standard Horizontal (Youtube or Website)",
//           "9:16 - Vertical (Instagram Reels, Tiktok, Shorts)",
//           "4:5 - Portrait (Facebook, Instagram)",
//           "1:1 - Square (other)",
//         ],
//         required: true,
//         order_index: 3,
//       },
//       {
//         id: "req_captions",
//         type: "multiple_choice",
//         question:
//           "Do you want captions on your final edit? (If you ordered RAW this is not applicable)",
//         options: ["Yes", "No", "I ordered RAW Footage"],
//         required: true,
//         order_index: 4,
//       },
//       {
//         id: "req_platform",
//         type: "text",
//         question:
//           "What is your main platform? (Example: Could be your website, YouTube, Instagram, Tiktok etc)",
//         required: true,
//         order_index: 5,
//       },
//       {
//         id: "req_important_note",
//         type: "text",
//         question: "IMPORTANT - PLEASE READ BEFORE SUBMITTING REQUIREMENTS",
//         description:
//           'All info provided (script, service/product details, names, dates, orientations, etc.) is accurate. Revisions due to incorrect or missing info may result in extra charges. Type "All information is accurate" to confirm.',
//         required: true,
//         order_index: 6,
//       },
//     ],
//     freelancer: {
//       _id: "test-seller",
//       user_id: "test-seller",
//       username: "TestSeller_Demo",
//       profilePicture:
//         "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150",
//       bio: "Test seller account for demonstrating order requirements flow",
//       rating: 5.0,
//       total_reviews: 999,
//       total_orders: 999,
//       verified: true,
//       category: "spokesperson",
//       invite_code: null,
//       invite_bonus_expires_at: null,
//       status: "approved",
//       created_at: "2025-01-01T00:00:00Z",
//       updated_at: "2025-01-01T00:00:00Z",
//     },
//   },
// ];
