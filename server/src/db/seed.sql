-- seed.sql
USE yourfits;

-- Clear previous data
SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM refresh_tokens;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM cart_items;
DELETE FROM carts;
DELETE FROM product_variants;
DELETE FROM products;
DELETE FROM categories;
DELETE FROM livestream_messages;
DELETE FROM livestream_products;
DELETE FROM livestreams;
DELETE FROM users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Insert Users
-- Passwords are real bcrypt hashes (salt rounds 12)
-- admin@yourfits.com    → Admin@123
-- customer@yourfits.com → Customer@123
INSERT INTO users (id, email, password_hash, name, role, preferences) VALUES
(1, 'admin@yourfits.com', '$2b$12$rBalsA5./diXfEzU4xImYOJlpflxa7TBVRPX1YDAz9eRxiv1lxzzm', 'Admin User', 'admin', '{"theme": "dark", "receive_emails": true}'),
(2, 'customer@yourfits.com', '$2b$12$RPAAdZ/Kq/ad8tXf7LO3RehDa25PcHCAOOa9JCeksEI1OrXcSZI.u', 'Alex Mercer', 'customer', '{"categories": ["T-Shirts", "Hoodies"], "sizes": ["M", "L"]}');

-- 2. Insert Categories
INSERT INTO categories (id, name, parent_id) VALUES
(1, 'Men', NULL),
(2, 'Women', NULL),
(3, 'Accessories', NULL),
(4, 'T-Shirts', 1),
(5, 'Shirts', 1),
(6, 'Hoodies & Sweatshirts', 1),
(7, 'Dresses', 2),
(8, 'Tops & Blouses', 2),
(9, 'Bags', 3),
(10, 'Footwear', 3);

-- 3. Insert Products
-- All images from Unsplash (real clothing photography), prices in INR
INSERT INTO products (id, name, description, price, category_id, stock, image_url, attributes, is_active) VALUES

-- Men's T-Shirts
(1,
 'Classic Organic Cotton Crew T-Shirt',
 'Crafted from 100% GOTS-certified organic cotton, this essential crewneck tee features a relaxed-regular fit with reinforced shoulder seams. Breathable, pre-shrunk, and designed for all-day comfort. Available in timeless solid tones that pair effortlessly with joggers, chinos, or denim.',
 499, 4, 150,
 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop&q=80',
 '{"colors": ["White", "Black", "Navy Blue", "Olive Grey"], "sizes": ["XS", "S", "M", "L", "XL", "XXL"], "material": "100% GOTS Organic Cotton", "fit": "Regular Fit"}',
 TRUE),

(2,
 'Urban Graphic Vintage Washed Tee',
 'A street-ready graphic tee with a retro distressed print on a soft-washed cotton body. The enzyme-washed fabric gives it an authentic worn-in feel right out of the box. Perfect for casual outings, festivals, or layering under an open shirt.',
 699, 4, 80,
 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Washed Charcoal", "Cream Off-White"], "sizes": ["S", "M", "L", "XL"], "material": "100% Ring-Spun Cotton", "fit": "Oversized Fit"}',
 TRUE),

(3,
 'Slim-Fit Piqué Polo Shirt',
 'Engineered for a smart-casual aesthetic, this piqué knit cotton polo features a clean three-button placket, ribbed collar, and a subtle embroidered crest on the left chest. Slim-fit silhouette drapes cleanly. Ideal for office-casual Fridays, brunches, or weekend errands.',
 999, 4, 120,
 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Navy", "White", "Forest Green", "Burgundy"], "sizes": ["S", "M", "L", "XL", "XXL"], "material": "95% Cotton, 5% Elastane", "fit": "Slim Fit"}',
 TRUE),

-- Men's Shirts
(4,
 'Premium Linen Long Sleeve Summer Shirt',
 'Pure linen long-sleeve shirt engineered for warm climates. The breathable open weave keeps you cool while the slightly structured collar maintains a polished look. Button-down front with a single chest pocket. Pairs beautifully with white trousers or tailored chinos.',
 1499, 5, 60,
 'https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Sand Beige", "Light Blue", "Olive", "White"], "sizes": ["S", "M", "L", "XL"], "material": "100% European Linen", "fit": "Relaxed Fit"}',
 TRUE),

(5,
 'Oxford Weave Button-Down Formal Shirt',
 'A wardrobe cornerstone, this Oxford-weave cotton shirt combines structure with comfort. The textured twill weave, buttoned collar, and rounded single-button cuffs deliver a polished look suitable for boardrooms or dressy events. Machine washable and colour-fast.',
 1299, 5, 90,
 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Oxford Blue", "Crisp White", "Light Grey"], "sizes": ["S", "M", "L", "XL", "XXL"], "material": "100% Combed Cotton Oxford", "fit": "Regular Fit"}',
 TRUE),

-- Men's Hoodies
(6,
 'Heavyweight Brushed Fleece Pullover Hoodie',
 'Built for cold-weather comfort, this 380GSM brushed fleece hoodie features a double-lined hood, ribbed kangaroo pocket, and reinforced flatlock stitching at every seam. The heavyweight fabric retains warmth without excessive bulk. A premium staple for winter layering.',
 1799, 6, 110,
 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Jet Black", "Heather Grey", "Forest Green", "Charcoal"], "sizes": ["S", "M", "L", "XL", "XXL"], "material": "80% Cotton, 20% Polyester Fleece", "fit": "Regular Fit"}',
 TRUE),

(7,
 'Minimalist Zip-Up Sweatshirt Hoodie',
 'A sleek contemporary take on the classic zip hoodie. Lightweight 280GSM French terry fabric with a smooth exterior finish, metal YKK zipper, ribbed cuffs, and a low-profile hood. Refined enough for casual workplaces, versatile enough for weekends.',
 1599, 6, 75,
 'https://images.unsplash.com/photo-1516826957135-700dedea698c?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Stone Grey", "Burgundy Wine", "Slate Blue"], "sizes": ["S", "M", "L", "XL"], "material": "70% Cotton, 30% Polyester", "fit": "Regular Fit"}',
 TRUE),

-- Women's Dresses
(8,
 'Breezy Floral Wrap Midi Dress',
 'A warm-weather essential, this v-neck wrap dress in a vibrant floral print features adjustable self-tie belt, flutter sleeves, and a flowing midi hem. Made from lightweight viscose that drapes beautifully and moves with your body. Perfect for garden parties, beach getaways, or lunch dates.',
 1999, 7, 50,
 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Red Floral", "Blue Floral Print", "Yellow Sunflower"], "sizes": ["XS", "S", "M", "L", "XL"], "material": "100% Viscose", "fit": "Wrap Fit"}',
 TRUE),

(9,
 'Elegant Satin Cowl-Neck Cocktail Dress',
 'Effortlessly glamorous, this satin cowl-neck cocktail dress features a delicate bias cut that skims the body beautifully, a side-slit hem, and adjustable spaghetti straps. Luxurious charmeuse satin fabric catches the light at every movement. Ideal for evening events, celebrations, or formal gatherings.',
 2999, 7, 30,
 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Emerald Green", "Midnight Black", "Champagne Gold"], "sizes": ["XS", "S", "M", "L"], "material": "100% Charmeuse Satin", "fit": "Body Skimming"}',
 TRUE),

(10,
 'A-Line Ribbed Knit Sweater Dress',
 'A cosy yet chic sweater dress crafted from a soft ribbed knit blend. Features a mock-turtleneck collar, dropped shoulders, and a flattering A-line skirt hem that hits just below the knee. Pairs effortlessly with knee-high boots and a tote bag for a complete autumn-winter look.',
 2499, 7, 45,
 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Camel Brown", "Burgundy", "Dusty Rose"], "sizes": ["XS", "S", "M", "L", "XL"], "material": "50% Viscose, 30% Polyester, 20% Nylon", "fit": "A-Line"}',
 TRUE),

-- Women's Tops & Blouses
(11,
 'Satin Adjustable Strap Cami Top',
 'A versatile wardrobe piece that transitions effortlessly from day to night. Made from a lustrous satin-weave polyester, this cami top features fully adjustable spaghetti straps, a delicate lace trim at the neckline, and a relaxed drape. Layer under a blazer for office wear or let it shine solo for evenings out.',
 899, 8, 100,
 'https://images.unsplash.com/photo-1594938298603-c8148c4b4157?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Champagne", "Blush Pink", "Jet Black", "Ivory"], "sizes": ["XS", "S", "M", "L", "XL"], "material": "95% Polyester, 5% Spandex Satin", "fit": "Relaxed"}',
 TRUE),

(12,
 'Oversized Drop-Shoulder Cotton Blouse',
 'Relaxed oversized blouse cut from 100% woven organic cotton. Features drop-shoulder seams, a gently curved hem with side slits, and a classic straight collar. The roomy silhouette makes it easy to tuck in or wear loose. Ideal for layering over wide-leg trousers or high-waisted skirts.',
 1199, 8, 85,
 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Crisp White", "Soft Blush Pink", "Powder Blue"], "sizes": ["XS", "S", "M", "L", "XL"], "material": "100% Woven Organic Cotton", "fit": "Oversized"}',
 TRUE),

-- Accessories – Bags
(13,
 'Full-Grain Leather Structured Tote Bag',
 'Handcrafted from full-grain vegetable-tanned leather, this spacious tote features top magnetic snap closure, interior zipper pocket, two open pockets for essentials, and a padded 13-inch laptop sleeve. Sturdy rolled leather handles and adjustable detachable shoulder strap. Develops a beautiful patina over time.',
 3999, 9, 25,
 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Tan Caramel", "Midnight Black", "Cognac Brown"], "sizes": ["One Size"], "material": "Full-Grain Vegetable-Tanned Leather", "dimensions": "40cm x 30cm x 15cm"}',
 TRUE),

(14,
 'Waxed Canvas Rolltop Travel Backpack',
 'A rugged everyday-carry backpack built for travel and commutes alike. Made from water-resistant waxed canvas with genuine leather accent straps and base panel. Features a rolltop closure, padded back panel, 15-inch laptop sleeve, and multiple interior organiser pockets. Capacity: 28L.',
 2299, 9, 40,
 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Olive Drab", "Charcoal Grey", "Dark Brown"], "sizes": ["One Size"], "material": "Waxed Canvas & Genuine Leather", "capacity": "28 Litres"}',
 TRUE),

-- Accessories – Footwear
(15,
 'Minimalist Genuine Leather Low-Top Sneakers',
 'Clean, uncluttered, and timeless — these low-top leather sneakers feature a full-grain leather upper, cushioned insole with memory foam, and a lightweight vulcanised rubber sole. Tonal stitching, a subtle side logo deboss, and a slim profile make these the perfect blank canvas for any outfit.',
 2799, 10, 60,
 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Triple White", "White/Gum Sole"], "sizes": ["6", "7", "8", "9", "10", "11", "12"], "material": "Full-Grain Leather Upper, Rubber Sole", "sole": "Vulcanised Rubber"}',
 TRUE),

(16,
 'Handcrafted Suede Chelsea Ankle Boots',
 'Elegantly crafted from premium Spanish suede, these Chelsea boots feature elasticated side gussets, a leather pull tab, a low stacked heel, and a durable leather-wrapped sole. The sleek silhouette makes them a versatile choice that pairs perfectly with slim-fit jeans, chinos, or formal trousers.',
 3499, 10, 35,
 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&h=800&fit=crop&q=80',
 '{"colors": ["Sand Suede", "Chocolate Brown", "Slate Grey"], "sizes": ["7", "8", "9", "10", "11"], "material": "Premium Spanish Suede, Leather Sole", "heel": "3cm Stacked Heel"}',
 TRUE);

-- 4. Insert Product Variants
INSERT INTO product_variants (product_id, size, color, stock, price_modifier) VALUES
-- Product 1 (Organic Crew Tee)
(1, 'S', 'White', 30, 0.00),
(1, 'M', 'White', 40, 0.00),
(1, 'L', 'White', 40, 0.00),
(1, 'XL', 'White', 20, 0.00),
(1, 'M', 'Black', 20, 0.00),
(1, 'L', 'Black', 20, 0.00),
-- Product 2 (Graphic Tee)
(2, 'S', 'Washed Charcoal', 20, 0.00),
(2, 'M', 'Washed Charcoal', 25, 0.00),
(2, 'L', 'Washed Charcoal', 20, 0.00),
(2, 'M', 'Cream Off-White', 15, 0.00),
-- Product 3 (Polo)
(3, 'M', 'Navy', 40, 0.00),
(3, 'L', 'Navy', 40, 0.00),
(3, 'M', 'Forest Green', 30, 0.00),
(3, 'L', 'Forest Green', 30, 0.00),
-- Product 6 (Heavyweight Hoodie)
(6, 'M', 'Heather Grey', 30, 0.00),
(6, 'L', 'Heather Grey', 30, 0.00),
(6, 'XL', 'Heather Grey', 20, 0.00),
(6, 'M', 'Jet Black', 30, 0.00),
(6, 'L', 'Jet Black', 30, 0.00),
-- Product 8 (Floral Dress)
(8, 'S', 'Blue Floral Print', 20, 0.00),
(8, 'M', 'Blue Floral Print', 20, 0.00),
(8, 'L', 'Blue Floral Print', 10, 0.00),
(8, 'S', 'Red Floral', 15, 0.00),
(8, 'M', 'Red Floral', 15, 0.00),
-- Product 13 (Leather Tote)
(13, 'One Size', 'Tan Caramel', 15, 0.00),
(13, 'One Size', 'Midnight Black', 10, 0.00),
-- Product 15 (White Sneakers)
(15, '8', 'Triple White', 15, 0.00),
(15, '9', 'Triple White', 15, 0.00),
(15, '10', 'Triple White', 15, 0.00),
(15, '9', 'White/Gum Sole', 15, 0.00),
(15, '10', 'White/Gum Sole', 15, 0.00),
-- Product 16 (Chelsea Boots)
(16, '8', 'Sand Suede', 10, 0.00),
(16, '9', 'Sand Suede', 10, 0.00),
(16, '10', 'Sand Suede', 10, 0.00),
(16, '9', 'Chocolate Brown', 10, 0.00);

-- 5. Seed Cart for Demo Customer
INSERT INTO carts (id, user_id) VALUES (1, 2);
INSERT INTO cart_items (cart_id, product_id, quantity, size, color) VALUES
(1, 1, 2, 'M', 'White'),
(1, 6, 1, 'L', 'Heather Grey');

-- 6. Insert Livestreams
INSERT INTO livestreams (id, title, description, host_name, status, video_url, scheduled_at, started_at) VALUES
(1, 'YourFits Summer Launch Live!', 'Join Fashion Guru Priya as she reveals our exclusive new Summer collection! Live styling tips, exclusive discounts, and real-time Q&A.', 'Fashion Guru Priya', 'live', 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-shop-choosing-clothes-34351-large.mp4', NULL, NOW()),
(2, 'Monochrome Wardrobe Essentials', 'Learn how to build a high-impact capsule wardrobe using only black, white, and grey items. Hosted by Celebrity Stylist Karan.', 'Stylist Karan', 'scheduled', 'https://assets.mixkit.co/videos/preview/mixkit-woman-choosing-clothes-in-a-boutique-33922-large.mp4', DATE_ADD(NOW(), INTERVAL 1 DAY), NULL);

-- 7. Insert Livestream Products
INSERT INTO livestream_products (livestream_id, product_id, is_pinned) VALUES
(1, 1, TRUE),   -- Classic Organic Cotton Crew T-Shirt (Pinned)
(1, 2, FALSE),  -- Urban Graphic Vintage Washed Tee
(1, 6, FALSE),  -- Heavyweight Brushed Fleece Pullover Hoodie
(1, 8, FALSE),  -- Breezy Floral Wrap Midi Dress
(1, 13, FALSE), -- Full-Grain Leather Structured Tote Bag
(2, 2, FALSE),  -- Urban Graphic Vintage Washed Tee
(2, 6, FALSE),  -- Heavyweight Brushed Fleece Pullover Hoodie
(2, 13, FALSE); -- Full-Grain Leather Structured Tote Bag
