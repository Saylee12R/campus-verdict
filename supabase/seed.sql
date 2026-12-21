-- Campus Verdict — Seed Data (Demo Pilot for IIIT Lucknow)
-- Clearly marks all sample reviews with is_demo = true.

insert into public.colleges (
  id, name, short_name, city, campus_area, gate_landmark, allowed_email_domains, status, student_contributors_count
) values
  (
    'iiit-lucknow',
    'Indian Institute of Information Technology, Lucknow',
    'IIIT Lucknow',
    'Lucknow',
    'Chak Ganjaria, Sultanpur Road',
    'IIITL Main Gate (CG City)',
    array['iiitl.ac.in'],
    'active',
    184
  ),
  (
    'iim-lucknow',
    'Indian Institute of Management, Lucknow',
    'IIM Lucknow',
    'Lucknow',
    'Prabandh Nagar, IIM Road',
    'IIML Main Gate',
    array['iiml.ac.in'],
    'preview',
    0
  ),
  (
    'mnnit-allahabad',
    'MNNIT Allahabad',
    'MNNIT Prayagraj',
    'Prayagraj',
    'Teliarganj',
    'MNNIT Gate 1',
    array['mnnit.ac.in'],
    'preview',
    0
  )
on conflict (id) do update set
  name = excluded.name,
  short_name = excluded.short_name,
  city = excluded.city,
  campus_area = excluded.campus_area,
  gate_landmark = excluded.gate_landmark,
  allowed_email_domains = excluded.allowed_email_domains,
  status = excluded.status,
  student_contributors_count = excluded.student_contributors_count;

insert into public.restaurants (
  id, slug, college_id, name, area, address, cuisine, primary_category, food_options,
  price_per_person, budget_tier, distance_km, distance_label, walking_minutes, travel_note,
  image, image_alt, campus_rating, demo_public_rating, review_count, visit_verified_count,
  demo_hours, map_query, lat, lng, occasions, atmospheres, group_sizes, discovery_categories,
  trending_tag, is_popular, short_hook, why_students_love_it, menu_highlights,
  dineout_available, swiggy_available, recent_activity_score, is_demo
) values
  (
    'chai-circuit', 'chai-circuit-and-co', 'iiit-lucknow', 'Chai Circuit & Co.',
    'Chak Ganjaria Main Road', 'CG City Plaza, 450m from IIITL Main Gate, Sultanpur Rd, Lucknow',
    'Cafe, Kulhad Chai & Sandwiches', 'Cafe', array['Cafe', 'Vegetarian', 'Fast food'],
    160, '100-200', 0.50, '0.5 km', 6, '6 min walk from IIITL gate',
    '/images/places/chai-circuit.jpg', 'Warm wooden cafe interior with espresso counter and sunlit seating',
    4.7, 4.3, 42, 28, '8:30 AM – 11:30 PM (Demo hours)', 'Chak Ganjaria, Sultanpur Road, Lucknow',
    26.8012, 81.0238,
    array['Casual hangout', 'Study session', 'Weekend outing'],
    array['Quiet', 'Aesthetic'],
    array['Solo', '2 people', '3–4 people'],
    array['Budget eats', 'Cafe hopping', 'Hidden gems'],
    'Budget friendly', true,
    'Plug points at every booth, ₹40 kulhad chai, and grilled pesto toasties.',
    array[
      'Reliable Wi-Fi and wall sockets make it the go-to off-campus spot during hackathons and quiz prep.',
      'Under-₹180 combo meals that don''t feel watered down like hostel canteen snacks.',
      'Zero judgement if a group of 3–4 camps over two cold coffees for two hours.'
    ],
    '[{"name":"Bun Maska & Saffron Kulhad Chai","price":85,"isVeg":true,"note":"Most ordered"},{"name":"Bombay Masala Grilled Toastie","price":110,"isVeg":true},{"name":"Hazelnut Cold Brew","price":145,"isVeg":true},{"name":"Peri-Peri Maggi & Cheese Fries","price":130,"isVeg":true}]'::jsonb,
    false, true, 94, true
  ),
  (
    'ganjaria-rooftop', 'the-ganjaria-deck', 'iiit-lucknow', 'The Ganjaria Deck',
    'Ahmamau Crossing, Sultanpur Rd', '3rd Floor, Skyline Arcade, Ahmamau, Sultanpur Rd, Lucknow',
    'Continental, Wood-Fired & Specialty Coffee', 'Cafe', array['Cafe', 'Vegetarian', 'Non-vegetarian', 'Desserts'],
    360, '200-400', 2.40, '2.4 km', null, '7 min e-rickshaw from campus',
    '/images/places/ganjaria-rooftop.jpg', 'Evening cafe dining room with pendant lamps and cozy wooden tables',
    4.8, 4.4, 51, 33, '11:30 AM – 11:30 PM (Demo hours)', 'Ahmamau, Sultanpur Road, Lucknow',
    26.8091, 81.0065,
    array['Date', 'Casual hangout', 'Birthday', 'Weekend outing'],
    array['Aesthetic', 'Outdoor', 'Lively'],
    array['2 people', '3–4 people', '5+ people'],
    array['Cafe hopping', 'Birthday spots', 'Group hangouts'],
    'Weekend favourite', true,
    'Fairy-lit terrace overlooking Sultanpur Road with solid pasta & mocktails.',
    array[
      'Best golden-hour terrace near campus without having to travel 40 minutes into Gomti Nagar.',
      'Table layout handles both quiet 2-person corner dates and 6-person birthday cakes.',
      'Consistent Alfredo penne and lotus biscoff cheesecake at student-bearable prices.'
    ],
    '[{"name":"Pink Sauce Arrabbiata Penne","price":295,"isVeg":true,"note":"Campus favourite"},{"name":"Smoked Chicken & Pesto Flatbread","price":340,"isVeg":false},{"name":"Biscoff Cold Coffee","price":190,"isVeg":true},{"name":"Warm Choco Lava Skillet","price":230,"isVeg":true}]'::jsonb,
    true, true, 98, true
  ),
  (
    'awadh-dastarkhwan', 'awadh-dastarkhwan-kitchen', 'iiit-lucknow', 'Awadh Dastarkhwan Kitchen',
    'Gomti Nagar Extension', 'Sector 4 Market, Near Ekana Stadium Approach, Lucknow',
    'Awadhi, Mughlai & Biryani', 'Non-vegetarian', array['Non-vegetarian', 'Vegetarian'],
    520, '400-700', 4.20, '4.2 km', null, '12 min auto via Shaheed Path',
    '/images/places/awadh-dastarkhwan.jpg', 'Fragrant saffron biryani served in a copper bowl with herbs and spices',
    4.6, 4.5, 38, 24, '12:00 PM – 11:45 PM (Demo hours)', 'Gomti Nagar Extension, Lucknow',
    26.8172, 81.0082,
    array['Group dinner', 'Birthday', 'Weekend outing'],
    array['Lively', 'Family-friendly'],
    array['3–4 people', '5+ people'],
    array['Group hangouts', 'Birthday spots'],
    'Weekend favourite', true,
    'Post-fest treat central: galouti platters, dum biryani, and massive portions.',
    array[
      'Split-bill friendly sharing handis—six people easily eat well around ₹500 each.',
      'Fast table turnaround on Sunday nights when hostels empty out for group dinners.',
      'Solid vegetarian paneer lababdar and subz dum handi alongside the classic kebabs.'
    ],
    '[{"name":"Lucknowi Mutton Dum Biryani Handi","price":420,"isVeg":false,"note":"Serves 2"},{"name":"Ulte Tawe Ka Paratha & Galouti","price":310,"isVeg":false},{"name":"Subz Nizami Handi & Butter Naan","price":280,"isVeg":true},{"name":"Shahi Tukda with Rabri","price":165,"isVeg":true}]'::jsonb,
    true, true, 89, true
  ),
  (
    'midnight-momo', 'midnight-momo-junction', 'iiit-lucknow', 'Midnight Momo Junction',
    'Chak Ganjaria Gate 2 Lane', '850m from IIITL, Opposite CG City Medicity Turn, Lucknow',
    'Tibetan, Indo-Chinese & Rolls', 'Fast food', array['Fast food', 'Non-vegetarian', 'Vegetarian'],
    150, '100-200', 0.90, '0.9 km', 11, '11 min walk or 3 min bike ride',
    '/images/places/midnight-momo.jpg', 'Steaming dumplings served in a basket with spicy red chutney',
    4.5, 4.1, 64, 39, '4:00 PM – 1:30 AM (Demo hours)', 'CG City, Sultanpur Road, Lucknow',
    26.8035, 81.0211,
    array['Casual hangout', 'Weekend outing'],
    array['Lively', 'Outdoor'],
    array['Solo', '2 people', '3–4 people', '5+ people'],
    array['Budget eats', 'Late-evening cravings'],
    'Budget friendly', true,
    'Open till 1:30 AM for kurkure momos, chilly paneer rolls, and post-lab hunger.',
    array[
      'The only reliable hot kitchen near CG City after 11:30 PM.',
      'Spicy fiery garlic chutney actually tastes fresh, not watery.',
      '₹140 gets you a full plate of tandoori momos plus masala lemonade.'
    ],
    '[{"name":"Kurkure Chicken Momos (8 pcs)","price":140,"isVeg":false,"note":"Late-night hit"},{"name":"Paneer Tikka Kathi Roll","price":120,"isVeg":true},{"name":"Veg Thukpa Bowl","price":135,"isVeg":true},{"name":"Chilli Garlic Noodles","price":145,"isVeg":true}]'::jsonb,
    false, true, 95, true
  ),
  (
    'filter-kapi', 'dakshin-filter-house', 'iiit-lucknow', 'Dakshin Filter House',
    'Ahmamau Market', 'Ground Floor, Lotus Enclave, Ahmamau, Lucknow',
    'South Indian & Filter Coffee', 'Vegetarian', array['Vegetarian', 'Cafe'],
    210, '200-400', 2.10, '2.1 km', null, '6 min ride from campus gate',
    '/images/places/filter-kapi.jpg', 'Crisp golden masala dosa with coconut chutney and sambar',
    4.6, 4.4, 29, 19, '7:30 AM – 10:00 PM (Demo hours)', 'Ahmamau Market, Lucknow',
    26.8074, 81.0089,
    array['Study session', 'Casual hangout', 'Weekend outing'],
    array['Quiet', 'Family-friendly'],
    array['Solo', '2 people', '3–4 people'],
    array['Budget eats', 'Hidden gems'],
    'New discovery', false,
    'Calm morning spot for crisp ghee podi idli, masala dosa, and strong filter coffee.',
    array[
      'Peaceful acoustic vibe in the mornings—students go here after 8 AM classes or before internships.',
      '100% vegetarian kitchen with crisp dosas and zero greasy aftertaste.',
      'Brass tumbler filter coffee costs ₹55 and wakes you up better than instant espresso.'
    ],
    '[{"name":"Ghee Roast Masala Dosa","price":155,"isVeg":true,"note":"Student favourite"},{"name":"Mini Podi Idli Platter","price":125,"isVeg":true},{"name":"Madras Filter Kaapi","price":55,"isVeg":true},{"name":"Rava Onion Uttapam","price":165,"isVeg":true}]'::jsonb,
    false, true, 76, true
  ),
  (
    'brick-oven', 'brick-and-basil-pizzeria', 'iiit-lucknow', 'Brick & Basil Pizzeria',
    'Shaheed Path Service Lane', 'Shop 12, Aravalli Square, Shaheed Path, Lucknow',
    'Italian, Sourdough Pizza & Pastas', 'Fast food', array['Fast food', 'Vegetarian', 'Non-vegetarian'],
    480, '400-700', 3.60, '3.6 km', null, '10 min auto towards Shaheed Path',
    '/images/places/brick-oven.jpg', 'Freshly baked Neapolitan pizza with melted mozzarella and basil leaves',
    4.7, 4.3, 34, 22, '12:00 PM – 11:30 PM (Demo hours)', 'Shaheed Path, Gomti Nagar Extension, Lucknow',
    26.8058, 80.9964,
    array['Birthday', 'Group dinner', 'Date', 'Casual hangout'],
    array['Lively', 'Aesthetic'],
    array['2 people', '3–4 people', '5+ people'],
    array['Birthday spots', 'Group hangouts'],
    'Weekend favourite', true,
    'Blistered Neapolitan pies, garlic knots, and group-friendly long tables.',
    array[
      'Two 12-inch pizzas + garlic bread + pitchers easily cover a 4-person birthday treat.',
      'Crust has genuine char instead of thick delivery-chain dough.',
      'Dineout weekday combo deals save ₹200–₹300 on group tabs (demo concept).'
    ],
    '[{"name":"Burrata & Roasted Garlic Margherita","price":440,"isVeg":true,"note":"Best seller"},{"name":"Peri-Peri Smoked Chicken Pie","price":495,"isVeg":false},{"name":"Truffle Mushroom Garlic Knots","price":210,"isVeg":true},{"name":"Tiramisu Jar","price":220,"isVeg":true}]'::jsonb,
    true, true, 87, true
  ),
  (
    'saffron-courtyard', 'saffron-courtyard', 'iiit-lucknow', 'Saffron Courtyard',
    'Gomti Nagar Phase 2', 'Courtyard Terrace, Riviera Greens, Gomti Nagar, Lucknow',
    'Modern Indian, Grills & Mocktails', 'Non-vegetarian', array['Non-vegetarian', 'Vegetarian', 'Desserts'],
    820, '700+', 6.80, '6.8 km', null, '18 min cab from IIITL',
    '/images/places/saffron-courtyard.jpg', 'Candlelit courtyard restaurant table with warm ambient lighting',
    4.8, 4.6, 22, 15, '12:30 PM – 12:00 AM (Demo hours)', 'Gomti Nagar, Lucknow',
    26.8462, 81.0014,
    array['Date', 'Birthday', 'Group dinner', 'Weekend outing'],
    array['Aesthetic', 'Outdoor', 'Family-friendly'],
    array['2 people', '3–4 people', '5+ people'],
    array['Birthday spots', 'Hidden gems'],
    null, false,
    'Save-up celebration spot with olive-tree courtyard seating and standout starters.',
    array[
      'Picked for placement celebrations, farewells, and special dates when ₹700+ is worth it.',
      'Warm lantern lighting and attentive staff without feeling stiff.',
      'Both veg kebab platters and slow-cooked curries get consistently high marks.'
    ],
    '[{"name":"Chargrilled Bhatti Paneer Skewers","price":380,"isVeg":true},{"name":"Awadhi Murgh Malai Tikka","price":460,"isVeg":false,"note":"Signature"},{"name":"Dal Saffron & Truffle Kulcha","price":390,"isVeg":true},{"name":"Kesar Pista Baked Cheesecake","price":290,"isVeg":true}]'::jsonb,
    true, false, 73, true
  ),
  (
    'chatori-lane', 'chatori-chowk-express', 'iiit-lucknow', 'Chatori Chowk Express',
    'CG City Shopping Arcade', '1.4 km from IIITL, Near HCL IT City Gate, Sultanpur Rd, Lucknow',
    'North Indian Thalis, Chaat & Street Classics', 'Vegetarian', array['Vegetarian', 'Fast food'],
    145, '100-200', 1.40, '1.4 km', 17, '5 min e-rickshaw or 17 min walk',
    '/images/places/chatori-lane.jpg', 'Colorful Indian thali with curries, breads, and chutneys',
    4.4, 4.1, 47, 31, '11:00 AM – 11:00 PM (Demo hours)', 'HCL IT City, Chak Ganjaria, Lucknow',
    26.7975, 81.0155,
    array['Casual hangout', 'Group dinner'],
    array['Lively', 'Family-friendly'],
    array['Solo', '2 people', '3–4 people', '5+ people'],
    array['Budget eats', 'Late-evening cravings'],
    'Budget friendly', true,
    'Comforting ₹140 deluxe thali, crispy aloo tikki chaat, and fast counter service.',
    array[
      'Rescue option whenever mess food is rough—filling North Indian meal under ₹150.',
      'Hygiene is noticeably better than roadside stalls while keeping street-food prices.',
      'Quick 10-minute prep when you''re starving between evening club meetings.'
    ],
    '[{"name":"Student Special Mini Thali","price":140,"isVeg":true,"note":"Best value"},{"name":"Lucknowi Basket Chaat","price":115,"isVeg":true},{"name":"Chole Bhature Combo","price":130,"isVeg":true},{"name":"Mango Mint Lassi","price":70,"isVeg":true}]'::jsonb,
    false, true, 84, true
  ),
  (
    'velvet-whisk', 'the-velvet-whisk-creamery', 'iiit-lucknow', 'The Velvet Whisk Creamery',
    'Ahmamau High Street', 'Unit 4, Emerald Arcade, Ahmamau, Lucknow',
    'Desserts, Artisanal Waffles & Shakes', 'Desserts', array['Desserts', 'Cafe', 'Vegetarian'],
    260, '200-400', 2.80, '2.8 km', null, '8 min ride from IIITL gate',
    '/images/places/velvet-whisk.jpg', 'Artisanal dessert waffle topped with chocolate ganache and berries',
    4.7, 4.5, 31, 20, '1:00 PM – 12:30 AM (Demo hours)', 'Ahmamau, Lucknow',
    26.8104, 81.0031,
    array['Date', 'Birthday', 'Casual hangout', 'Weekend outing'],
    array['Aesthetic', 'Quiet'],
    array['Solo', '2 people', '3–4 people'],
    array['Cafe hopping', 'Late-evening cravings', 'Birthday spots'],
    'New discovery', false,
    'Pastel dessert studio famous for Belgian dark-choc waffles and 12 AM sundaes.',
    array[
      'Sweet treat run after late-evening labs—open till 12:30 AM with zero rush.',
      'Custom birthday dessert boxes and brownie towers pre-ordered by hostel wings.',
      'Not overly sugary; dark chocolate ganache tastes genuinely rich.'
    ],
    '[{"name":"Triple Dark Belgian Waffle","price":210,"isVeg":true,"note":"Campus #1 dessert"},{"name":"Salted Caramel Brownie Sundae","price":245,"isVeg":true},{"name":"Lotus Biscoff Thick Shake","price":220,"isVeg":true},{"name":"Mini Cheesecake Flight (3 pcs)","price":295,"isVeg":true}]'::jsonb,
    false, true, 86, true
  ),
  (
    'lulu-pan-asian', 'koi-wok-and-ramen-bar', 'iiit-lucknow', 'Koi Wok & Ramen Bar',
    'Amar Shaheed Path (Near Lulu Corridor)', 'Level 2, Boulevard Wing, Shaheed Path, Lucknow',
    'Pan-Asian, Ramen, Dim Sum & Sushi', 'Non-vegetarian', array['Non-vegetarian', 'Vegetarian', 'Fast food'],
    560, '400-700', 5.40, '5.4 km', null, '14 min cab along Shaheed Path',
    '/images/places/lulu-pan-asian.jpg', 'Steaming bowl of ramen noodles with soft-boiled egg and scallions',
    4.6, 4.4, 27, 16, '12:00 PM – 11:00 PM (Demo hours)', 'Amar Shaheed Path, Lucknow',
    26.7879, 80.9854,
    array['Weekend outing', 'Date', 'Group dinner', 'Birthday'],
    array['Aesthetic', 'Lively'],
    array['2 people', '3–4 people', '5+ people'],
    array['Group hangouts', 'Hidden gems'],
    'New discovery', false,
    'Brothy spicy miso ramen, crispy bao buns, and upbeat weekend mall-run energy.',
    array[
      'Easy pairing with a weekend movie plan along the Shaheed Path mall corridor.',
      'Customizable spice levels and legit vegetarian shiitake ramen broth.',
      'Great booth seating for 4 friends splitting dim sum baskets and wok bowls.'
    ],
    '[{"name":"Spicy Miso Chicken Ramen","price":460,"isVeg":false,"note":"Most ordered"},{"name":"Crispy Tofu & Shiitake Bao (2 pcs)","price":320,"isVeg":true},{"name":"Crystal Veg Dim Sum Basket","price":340,"isVeg":true},{"name":"Burnt Garlic Fried Rice Bowl","price":360,"isVeg":true}]'::jsonb,
    true, true, 81, true
  ),
  (
    'banyan-bistro', 'banyan-lawn-bistro', 'iiit-lucknow', 'Banyan Lawn Bistro',
    'Golf City / Sultanpur Link Road', 'Plot 9, Pocket B Courtyard, Golf City, Lucknow',
    'Global Cafe, Bowls & Acoustic Evenings', 'Cafe', array['Cafe', 'Vegetarian', 'Non-vegetarian', 'Desserts'],
    380, '200-400', 3.20, '3.2 km', null, '9 min auto near Golf City',
    '/images/places/banyan-bistro.jpg', 'Open-air garden bistro patio with string lights and greenery',
    4.5, 4.3, 25, 14, '11:00 AM – 11:30 PM (Demo hours)', 'Sushant Golf City, Lucknow',
    26.7862, 81.0018,
    array['Date', 'Weekend outing', 'Casual hangout', 'Study session'],
    array['Outdoor', 'Aesthetic', 'Quiet'],
    array['Solo', '2 people', '3–4 people', '5+ people'],
    array['Cafe hopping', 'Hidden gems'],
    null, false,
    'Breezy garden lawn under an old banyan tree—quiet by day, acoustic on Saturdays.',
    array[
      'One of the few genuinely green outdoor lawns near IIIT Lucknow.',
      'Afternoon hours are super calm for reading or working with iced matcha.',
      'Saturday acoustic sets attract small student groups who want ambience over loud DJs.'
    ],
    '[{"name":"Herb Roasted Cottage Cheese Bowl","price":310,"isVeg":true},{"name":"Peri-Peri Grilled Chicken Burger","price":340,"isVeg":false},{"name":"Iced Peach Espresso Tonic","price":185,"isVeg":true,"note":"Signature"},{"name":"Baked Churros & Dip","price":210,"isVeg":true}]'::jsonb,
    true, false, 79, true
  ),
  (
    'paratha-adda', 'ahmamau-paratha-adda', 'iiit-lucknow', 'Ahmamau Paratha Adda',
    'CG City Outer Ring', '700m from IIITL Main Gate, Sultanpur Rd Service Lane, Lucknow',
    'Tandoori Parathas, Curries & Lassi', 'Vegetarian', array['Vegetarian', 'Fast food', 'Non-vegetarian'],
    130, '100-200', 0.70, '0.7 km', 9, '9 min walk from IIITL gate',
    '/images/places/paratha-adda.jpg', 'Golden stuffed Indian flatbread served with curd and pickle',
    4.5, 4.2, 53, 35, '8:00 AM – 1:00 AM (Demo hours)', 'Chak Ganjaria, Lucknow',
    26.8029, 81.0226,
    array['Casual hangout', 'Group dinner'],
    array['Outdoor', 'Lively'],
    array['Solo', '2 people', '3–4 people', '5+ people'],
    array['Budget eats', 'Late-evening cravings'],
    'Budget friendly', true,
    'Walkable stuffed tandoori parathas with white butter, dal makhani & tall lassi.',
    array[
      'Walking distance even for a midnight hostel craving—safe, lit main road stretch.',
      'Two giant paneer-pyaaz parathas + curd costs ₹120 and keeps you full till morning.',
      'Outdoor charpai-style benches fit 8-person hostel squads effortlessly.'
    ],
    '[{"name":"Amritsari Aloo-Paneer Tandoori Paratha","price":95,"isVeg":true,"note":"Top pick"},{"name":"Keema Paratha with Mint Raita","price":145,"isVeg":false},{"name":"Dal Makhani & 2 Butter Tandoori Roti","price":135,"isVeg":true},{"name":"Kesar Malai Kulhad Lassi","price":65,"isVeg":true}]'::jsonb,
    false, true, 91, true
  )
on conflict (id) do update set
  slug = excluded.slug,
  college_id = excluded.college_id,
  name = excluded.name,
  area = excluded.area,
  address = excluded.address,
  cuisine = excluded.cuisine,
  primary_category = excluded.primary_category,
  food_options = excluded.food_options,
  price_per_person = excluded.price_per_person,
  budget_tier = excluded.budget_tier,
  distance_km = excluded.distance_km,
  distance_label = excluded.distance_label,
  walking_minutes = excluded.walking_minutes,
  travel_note = excluded.travel_note,
  image = excluded.image,
  image_alt = excluded.image_alt,
  campus_rating = excluded.campus_rating,
  demo_public_rating = excluded.demo_public_rating,
  review_count = excluded.review_count,
  visit_verified_count = excluded.visit_verified_count,
  demo_hours = excluded.demo_hours,
  map_query = excluded.map_query,
  lat = excluded.lat,
  lng = excluded.lng,
  occasions = excluded.occasions,
  atmospheres = excluded.atmospheres,
  group_sizes = excluded.group_sizes,
  discovery_categories = excluded.discovery_categories,
  trending_tag = excluded.trending_tag,
  is_popular = excluded.is_popular,
  short_hook = excluded.short_hook,
  why_students_love_it = excluded.why_students_love_it,
  menu_highlights = excluded.menu_highlights,
  dineout_available = excluded.dineout_available,
  swiggy_available = excluded.swiggy_available,
  recent_activity_score = excluded.recent_activity_score,
  is_demo = excluded.is_demo;

-- Seed clearly labelled demo reviews (deterministic UUIDs so re-running seed is idempotent)
insert into public.reviews (
  id, restaurant_id, college_id, user_id, author_pseudonym, rating, budget_spent,
  occasion, comment, helpful_count, campus_verified, visit_verified,
  visit_verification_method, visit_proof_status, is_demo, created_at
) values
  ('10000000-0000-4000-8000-000000000001', 'ganjaria-rooftop', 'iiit-lucknow', null, 'ChaiAndCommits', 5, 340, 'Casual hangout', 'Took 4 wingmates here after end-sem labs. Sunset terrace seating is unmatched near campus and the pink sauce penne + biscoff cold coffee split cleanly at ₹340 each.', 19, true, true, 'Demo receipt check-in', 'verified', true, '2026-12-12T18:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'chai-circuit', 'iiit-lucknow', null, 'MidnightCoder_24', 5, 155, 'Study session', 'Life-saver during project sprints. Quiet corner tables have power sockets, Wi-Fi held up for a 3-hour Figma + Git session, and nobody rushed us out.', 24, true, true, 'Demo QR table check-in', 'verified', true, '2026-12-14T16:00:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'midnight-momo', 'iiit-lucknow', null, 'Hostel4Foodie', 4, 140, 'Casual hangout', 'Best 12:30 AM walk from campus. Kurkure chicken momos are super crunchy; seating is basic outdoor stools so go for quick bites or Swiggy delivery.', 15, true, false, null, 'none', true, '2026-12-13T20:00:00Z'),
  ('10000000-0000-4000-8000-000000000004', 'awadh-dastarkhwan', 'iiit-lucknow', null, 'GanjariaGourmet', 5, 510, 'Birthday', 'Celebrated a club senior''s birthday with a table of 7. Ordered two mutton dum handis, galouti platters, and shahi tukda. Zero waiting time when we booked ahead.', 14, true, true, 'Demo Dineout check-in', 'verified', true, '2026-12-10T19:30:00Z'),
  ('10000000-0000-4000-8000-000000000005', 'filter-kapi', 'iiit-lucknow', null, 'AhmamauExplorer', 5, 190, 'Study session', 'Hidden gem at 9 AM! Ghee roast dosa is crisp and the filter kaapi is genuinely strong. Great calm energy if you want a peaceful breakfast away from campus.', 11, true, true, 'Demo receipt check-in', 'verified', true, '2026-12-08T09:30:00Z'),
  ('10000000-0000-4000-8000-000000000006', 'brick-oven', 'iiit-lucknow', null, 'PixelSnacker', 5, 460, 'Group dinner', 'Finally proper blistered sourdough pizza within 15 mins of IIITL! Burrata Margherita + garlic knots for four came out under ₹475 per head.', 17, true, false, null, 'none', true, '2026-12-11T20:15:00Z'),
  ('10000000-0000-4000-8000-000000000007', 'velvet-whisk', 'iiit-lucknow', null, 'LateNightDebugger', 5, 250, 'Date', 'Super cute pastel lighting and quiet music. Shared the triple dark Belgian waffle and cheesecake flight—easily the best post-dinner dessert spot.', 12, true, true, 'Demo receipt check-in', 'verified', true, '2026-12-09T22:00:00Z'),
  ('10000000-0000-4000-8000-000000000008', 'paratha-adda', 'iiit-lucknow', null, 'Gate2Sprinter', 4, 125, 'Casual hangout', 'Unbeatable value at 700m from gate. Aloo-paneer tandoori paratha with kesar lassi hits every time after evening basketball.', 9, true, false, null, 'none', true, '2026-12-15T21:00:00Z'),
  ('10000000-0000-4000-8000-000000000009', 'saffron-courtyard', 'iiit-lucknow', null, 'PlacementTreat26', 5, 840, 'Date', 'Pricier than our usual Ahmamau spots, but totally worth it for an anniversary dinner or placement treat. Courtyard lights look surreal at 8 PM.', 16, true, true, 'Demo Dineout check-in', 'verified', true, '2026-12-05T20:30:00Z'),
  ('10000000-0000-4000-8000-000000000010', 'banyan-bistro', 'iiit-lucknow', null, 'AcousticWeekend', 4, 370, 'Weekend outing', 'Went Saturday evening for live acoustic guitar under the banyan tree. Iced peach espresso tonic was super refreshing; service slows slightly when packed.', 8, false, false, null, 'none', true, '2026-12-07T18:45:00Z'),
  ('10000000-0000-4000-8000-000000000011', 'lulu-pan-asian', 'iiit-lucknow', null, 'RamenRanger', 5, 540, 'Weekend outing', 'Did a movie + ramen run on Shaheed Path. Spicy miso broth and crispy tofu bao actually taste authentic—way better than generic mall Chinese.', 13, true, true, 'Demo receipt check-in', 'verified', true, '2026-12-06T17:00:00Z'),
  ('10000000-0000-4000-8000-000000000012', 'chatori-lane', 'iiit-lucknow', null, 'BudgetBtech', 4, 140, 'Group dinner', 'Clean, quick, and kind on the pocket before month-end. Mini thali + basket chaat keeps our whole hostel wing fed.', 10, true, false, null, 'none', true, '2026-12-13T19:00:00Z')
on conflict (id) do nothing;
