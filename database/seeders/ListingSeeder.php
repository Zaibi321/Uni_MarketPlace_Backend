<?php

namespace Database\Seeders;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ListingSeeder extends Seeder
{
    public function run(): void
    {
        $sellers = [
            ['name' => 'Ayesha Khan', 'email' => 'ayesha.khan@numl.edu.pk'],
            ['name' => 'Hassan Ali', 'email' => 'hassan.ali@numl.edu.pk'],
            ['name' => 'Fatima Noor', 'email' => 'fatima.noor@numl.edu.pk'],
            ['name' => 'Bilal Ahmed', 'email' => 'bilal.ahmed@numl.edu.pk'],
            ['name' => 'Sara Malik', 'email' => 'sara.malik@numl.edu.pk'],
        ];

        $sellerIds = [];
        foreach ($sellers as $seller) {
            $user = User::firstOrCreate(
                ['email' => $seller['email']],
                ['name' => $seller['name'], 'password' => Hash::make('password123')]
            );
            $sellerIds[] = $user->id;
        }

        $listings = [
            [
                'title' => 'Calculus & Analytical Geometry Book',
                'category' => 'Study',
                'price' => 1800,
                'condition' => 'Good condition',
                'phone_number' => '0312-4567890',
                'description' => 'Thomas\' Calculus, 13th edition. A few highlights inside but all pages intact. Great for first-year engineering students.',
                'image' => 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Wireless Bluetooth Headphones',
                'category' => 'Tech',
                'price' => 4500,
                'condition' => 'Like new',
                'phone_number' => '0333-1122334',
                'description' => 'Comfortable over-ear headphones with clear sound and good battery life. Used for one semester only, comes with charging cable.',
                'image' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Wooden Study Desk Lamp',
                'category' => 'Home',
                'price' => 2200,
                'condition' => 'Good condition',
                'phone_number' => '0345-6677889',
                'description' => 'Warm LED desk lamp, perfect for late-night study sessions. Adjustable neck and sturdy base.',
                'image' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'HP Laptop Backpack',
                'category' => 'Style',
                'price' => 3000,
                'condition' => 'Good condition',
                'phone_number' => '0301-9988776',
                'description' => 'Durable laptop backpack with padded compartment (fits up to 15.6"). Multiple pockets and water-resistant material.',
                'image' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Scientific Calculator (Casio fx-991ES)',
                'category' => 'Study',
                'price' => 2500,
                'condition' => 'Like new',
                'phone_number' => '0321-3344556',
                'description' => 'Original Casio fx-991ES Plus. Works perfectly, no scratches on screen. Ideal for engineering and math courses.',
                'image' => 'https://images.unsplash.com/photo-1611125832047-1d7ad1e8e48f?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Mechanical Keyboard (Red Switches)',
                'category' => 'Tech',
                'price' => 6500,
                'condition' => 'Good condition',
                'phone_number' => '0315-7788990',
                'description' => 'RGB mechanical keyboard with red switches. Smooth typing and great for coding. Includes original box.',
                'image' => 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Mini Desk Fan (USB)',
                'category' => 'Home',
                'price' => 1200,
                'condition' => 'Like new',
                'phone_number' => '0300-4455667',
                'description' => 'Quiet USB desk fan, three speed settings. Perfect for dorm rooms and study desks.',
                'image' => 'https://images.unsplash.com/photo-1532726966163-97b405bccf30?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Data Structures & Algorithms Notes Bundle',
                'category' => 'Study',
                'price' => 900,
                'condition' => 'Good condition',
                'phone_number' => '0334-2211334',
                'description' => 'Handwritten + printed notes covering DSA topics: arrays, trees, graphs, sorting. Helped me score an A.',
                'image' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Logitech Wireless Mouse',
                'category' => 'Tech',
                'price' => 2800,
                'condition' => 'Good condition',
                'phone_number' => '0311-5566778',
                'description' => 'Reliable wireless mouse with smooth tracking. Battery included, works on any surface.',
                'image' => 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Hoodie (Black, Medium)',
                'category' => 'Style',
                'price' => 2000,
                'condition' => 'Good condition',
                'phone_number' => '0342-8899001',
                'description' => 'Comfortable black hoodie, size M. Soft fleece inside, barely worn. No stains or fading.',
                'image' => 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Python Programming Book (Beginner to Pro)',
                'category' => 'Study',
                'price' => 1500,
                'condition' => 'Well loved',
                'phone_number' => '0307-1234567',
                'description' => 'Solid Python programming book for beginners. Some corner wear but content is clean and readable.',
                'image' => 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'USB-C Hub (6-in-1)',
                'category' => 'Tech',
                'price' => 3500,
                'condition' => 'Like new',
                'phone_number' => '0335-6677002',
                'description' => '6-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader. Handy for laptops with limited ports.',
                'image' => 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Ceramic Coffee Mug Set (2 pcs)',
                'category' => 'Home',
                'price' => 800,
                'condition' => 'Like new',
                'phone_number' => '0318-9900112',
                'description' => 'Two cute ceramic mugs, perfect for tea or coffee in the hostel. No chips or cracks.',
                'image' => 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Wrist Watch (Classic Analog)',
                'category' => 'Style',
                'price' => 3500,
                'condition' => 'Good condition',
                'phone_number' => '0309-4433221',
                'description' => 'Simple classic analog watch with leather strap. Clean look for classes and presentations.',
                'image' => 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'A4 Spiral Notebooks (Pack of 5)',
                'category' => 'Study',
                'price' => 700,
                'condition' => 'Like new',
                'phone_number' => '0323-7788112',
                'description' => 'Pack of 5 unused A4 spiral notebooks. 100 pages each. Bought extra, never used.',
                'image' => 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Portable Power Bank 10000mAh',
                'category' => 'Tech',
                'price' => 3200,
                'condition' => 'Good condition',
                'phone_number' => '0341-5566443',
                'description' => '10000mAh power bank, holds charge well. Dual USB output, charges phones quickly.',
                'image' => 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Bedside Table Organizer',
                'category' => 'Home',
                'price' => 1500,
                'condition' => 'Good condition',
                'phone_number' => '0305-6677881',
                'description' => 'Small wooden organizer for keys, phone, and stationery. Keeps your desk/bedside tidy.',
                'image' => 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Denim Jacket (Blue, Large)',
                'category' => 'Style',
                'price' => 2800,
                'condition' => 'Well loved',
                'phone_number' => '0313-2244668',
                'description' => 'Classic blue denim jacket, size L. Slight fade which gives it a nice look. Still very sturdy.',
                'image' => 'https://images.unsplash.com/photo-1527016021513-b09758b777bd?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'Drawing Tablet (Beginner)',
                'category' => 'Tech',
                'price' => 7500,
                'condition' => 'Good condition',
                'phone_number' => '0336-1100998',
                'description' => 'Beginner-friendly drawing tablet with pen. Great for digital art and design students. Works with Windows/Mac.',
                'image' => 'https://images.unsplash.com/photo-1561998338-13ad7883b20f?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
            [
                'title' => 'English Grammar & Composition Book',
                'category' => 'Study',
                'price' => 600,
                'condition' => 'Good condition',
                'phone_number' => '0322-3344110',
                'description' => 'Helpful for improving writing and grammar. Clean pages, no missing sections. Good for BS English/communication courses.',
                'image' => 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=900&q=80',
                'status' => 'available',
            ],
        ];

        foreach ($listings as $index => $data) {
            Listing::firstOrCreate(
                ['title' => $data['title']],
                array_merge($data, ['user_id' => $sellerIds[$index % count($sellerIds)]])
            );
        }
    }
}
