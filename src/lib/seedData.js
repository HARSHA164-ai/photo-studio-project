/**
 * Demo seed data for Photo Studiook.
 * Run from the Admin Dashboard → "Load Demo Content" button.
 * Uses real Unsplash photography images.
 */

export const seedHeroSlides = [
  {
    title: "Cinematic Wedding Stories",
    subtitle: "Every frame tells a love story — beautifully preserved forever.",
    imageURL: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2070&auto=format&fit=crop",
    isVisible: true,
    order: 0,
  },
  {
    title: "Pre-Wedding Romance",
    subtitle: "Capturing the magic before the vows — golden hour, pure emotion.",
    imageURL: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=2070&auto=format&fit=crop",
    isVisible: true,
    order: 1,
  },
  {
    title: "Maternity & Baby Sessions",
    subtitle: "The most precious chapters of life, captured with tenderness.",
    imageURL: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=2070&auto=format&fit=crop",
    isVisible: true,
    order: 2,
  },
];

export const seedCategories = [
  {
    name: "Weddings",
    slug: "weddings",
    description: "Cinematic wedding photography capturing every emotion and ritual.",
    coverImage: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800&auto=format&fit=crop",
    isActive: true,
  },
  {
    name: "Pre-Weddings",
    slug: "pre-weddings",
    description: "Stylized sessions telling your unique love story before the big day.",
    coverImage: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop",
    isActive: true,
  },
  {
    name: "Maternity & Baby",
    slug: "maternity-baby",
    description: "Gentle and warm shoots celebrating new life and motherhood.",
    coverImage: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop",
    isActive: true,
  },
  {
    name: "Portraits",
    slug: "portraits",
    description: "Striking individual and family portraits with a cinematic edge.",
    coverImage: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=800&auto=format&fit=crop",
    isActive: true,
  },
];

export const seedGallery = [
  { title: "First Dance", categoryName: "Weddings", categorySlug: "weddings", imageURL: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800&auto=format&fit=crop", featured: true },
  { title: "Bridal Glow", categoryName: "Weddings", categorySlug: "weddings", imageURL: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop", featured: true },
  { title: "Ceremony Moments", categoryName: "Weddings", categorySlug: "weddings", imageURL: "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=800&auto=format&fit=crop", featured: false },
  { title: "Sunset Romance", categoryName: "Pre-Weddings", categorySlug: "pre-weddings", imageURL: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop", featured: true },
  { title: "Golden Hour", categoryName: "Pre-Weddings", categorySlug: "pre-weddings", imageURL: "https://images.unsplash.com/photo-1521443014768-34f7f6012b1a?q=80&w=800&auto=format&fit=crop", featured: false },
  { title: "Tender Moments", categoryName: "Maternity & Baby", categorySlug: "maternity-baby", imageURL: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop", featured: false },
  { title: "Newborn Love", categoryName: "Maternity & Baby", categorySlug: "maternity-baby", imageURL: "https://images.unsplash.com/photo-1543342384-1f1350e27861?q=80&w=800&auto=format&fit=crop", featured: false },
  { title: "Cinematic Portrait", categoryName: "Portraits", categorySlug: "portraits", imageURL: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=800&auto=format&fit=crop", featured: false },
  { title: "Studio Session", categoryName: "Portraits", categorySlug: "portraits", imageURL: "https://images.unsplash.com/photo-1554048612-b6a3746ee914?q=80&w=800&auto=format&fit=crop", featured: false },
];

export const seedServices = [
  {
    title: "Cinematic Wedding",
    price: "From ₹35,000",
    desc: "Full day coverage with 2 cinematographers, drone footage, and a 5-minute cinematic highlight reel.",
    features: ["Pre-wedding consult", "10 hrs coverage", "4K Cinematic Video", "Drone Aerials", "Premium Album"],
    isFeatured: true,
    icon: "Film",
  },
  {
    title: "Premium Pre-Wedding",
    price: "From ₹18,000",
    desc: "A stylized outdoor or studio shoot telling the story of how you fell in love.",
    features: ["2 Locations", "4 hrs coverage", "50 Edited Photos", "Concept Styling"],
    isFeatured: true,
    icon: "Stars",
  },
  {
    title: "Baby & Maternity",
    price: "From ₹12,000",
    desc: "Gentle and beautiful sessions capturing the glow of pregnancy and the innocence of newborns.",
    features: ["Studio or Home", "Props Included", "20 Edited Photos", "2 hrs coverage"],
    isFeatured: true,
    icon: "Baby",
  },
  {
    title: "Traditional Photography",
    price: "From ₹25,000",
    desc: "Classic wedding photography covering all rituals, family portraits, and candid moments.",
    features: ["2 Photographers", "High-res gallery", "Premium Album", "Unlimited Photos"],
    isFeatured: false,
    icon: "Camera",
  },
  {
    title: "Event Coverage",
    price: "Custom Quote",
    desc: "Professional coverage for corporate events, birthdays, anniversaries, and grand openings.",
    features: ["Flexible Hours", "Quick Delivery", "Candid & Posed", "Event Highlight Video"],
    isFeatured: false,
    icon: "Users",
  },
];

export const seedTestimonials = [
  {
    clientName: "Priya & Arjun",
    serviceType: "Wedding Cinematic",
    rating: 5,
    review: "Absolutely phenomenal! The team captured every single emotion of our wedding day. The highlight reel made our entire family cry with joy. Worth every rupee!",
  },
  {
    clientName: "Anjali Reddy",
    serviceType: "Maternity Shoot",
    rating: 5,
    review: "The studio setup was gorgeous and the photographer was incredibly patient. The photos are exactly what I dreamed of — timeless and beautiful.",
  },
  {
    clientName: "Rahul & Deepika",
    serviceType: "Pre-Wedding",
    rating: 5,
    review: "We did a golden hour outdoor shoot and the results were breathtaking. They knew exactly how to make us feel natural and comfortable. 10/10!",
  },
  {
    clientName: "Sunita Sharma",
    serviceType: "Baby Shoot",
    rating: 5,
    review: "My newborn's photos are everything. So gentle with my baby and so professional. The final album is a treasure we'll cherish forever.",
  },
];

export const seedSettings = {
  studioName: "Photo Studiook",
  tagline: "Premium Cinematic Photography",
  aboutText: "Capturing life's most precious moments with a cinematic touch. Premium photography & videography studio based in Hyderabad.",
  phone: "+91 98765 43210",
  email: "hello@sahasraphotofactory.com",
  address: "Studio No. 4, Film Nagar, Hyderabad, Telangana 500096",
  instagram: "https://instagram.com/sahasraphotofactory",
  whatsapp: "919876543210",
  logoURL: "",
  defaultTitle: "Photo Studiook | Premium Cinematic Photography",
  defaultKeywords: "Wedding Photography Hyderabad, Cinematic Wedding Video, Pre Wedding Shoot, Maternity Photography",
};
