-- TableTaste Seed Data: Spice Garden Restaurant
-- Inserts Restaurant, 10 Tables, Categories, Menu Items, Option Groups, and Options

DO $$
DECLARE
    v_restaurant_id UUID;
    v_cat_starters UUID;
    v_cat_fried_rice UUID;
    v_cat_noodles UUID;
    v_cat_gobi UUID;
    v_cat_chicken UUID;
    v_cat_pasta UUID;
    v_cat_beverages UUID;
    
    v_item_gobi_manchurian UUID;
    v_item_chilli_gobi UUID;
    v_item_veg_fried_rice UUID;
    v_item_chicken_fried_rice UUID;
    v_item_schezwan_fried_rice UUID;
    v_item_veg_noodles UUID;
    v_item_chicken_noodles UUID;
    v_item_chicken_65 UUID;
    v_item_chilli_chicken UUID;
    v_item_white_pasta UUID;
    v_item_red_pasta UUID;
    v_item_lime_soda UUID;
    v_item_coke UUID;
    v_item_water UUID;
    
    v_grp_id UUID;
    i INT;
BEGIN
    -- 1. Insert Restaurant
    INSERT INTO restaurants (id, name, logo_url, address, phone)
    VALUES (
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'Spice Garden Restaurant',
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&auto=format&fit=crop&q=80',
        '42 MG Road, Brigade Junction, Bengaluru, Karnataka 560001',
        '+91 98765 43210'
    )
    ON CONFLICT (id) DO NOTHING;
    v_restaurant_id := 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

    -- 2. Insert 10 Tables (Table 1 through 10)
    FOR i IN 1..10 LOOP
        INSERT INTO restaurant_tables (restaurant_id, table_number, qr_token, is_active)
        VALUES (
            v_restaurant_id,
            i,
            'table-token-' || i || '-spicegarden',
            true
        )
        ON CONFLICT (table_number) DO NOTHING;
    END LOOP;

    -- 3. Insert Categories
    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Starters', 1, true) RETURNING id INTO v_cat_starters;

    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Gobi', 2, true) RETURNING id INTO v_cat_gobi;

    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Chicken', 3, true) RETURNING id INTO v_cat_chicken;

    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Fried Rice', 4, true) RETURNING id INTO v_cat_fried_rice;

    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Noodles', 5, true) RETURNING id INTO v_cat_noodles;

    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Pasta', 6, true) RETURNING id INTO v_cat_pasta;

    INSERT INTO categories (restaurant_id, name, display_order, is_active)
    VALUES (v_restaurant_id, 'Beverages', 7, true) RETURNING id INTO v_cat_beverages;

    -- 4. Insert Menu Items & Customizations

    -- Gobi Manchurian (In Gobi Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_gobi,
        'Gobi Manchurian',
        'Crispy fried cauliflower florets tossed in a spicy, sweet, and tangy Indo-Chinese Manchurian sauce with spring onions.',
        199.00,
        'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        15
    ) RETURNING id INTO v_item_gobi_manchurian;

    -- Options for Gobi Manchurian: Spice Level (Required)
    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_gobi_manchurian, 'Spice Level', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Mild', 0.00, 1),
        (v_grp_id, 'Medium', 0.00, 2),
        (v_grp_id, 'Spicy', 0.00, 3),
        (v_grp_id, 'Extra Spicy', 0.00, 4);

    -- Options for Gobi Manchurian: Crispiness (Required)
    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_gobi_manchurian, 'Crispiness', true, false, 2) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Normal', 0.00, 1),
        (v_grp_id, 'Crispy', 0.00, 2),
        (v_grp_id, 'Extra Crispy', 0.00, 3);

    -- Chilli Gobi (In Gobi Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_gobi,
        'Chilli Gobi',
        'Batter-coated crisp cauliflower tossed with vibrant green bell peppers, onions, green chillies, and soy glaze.',
        209.00,
        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        15
    ) RETURNING id INTO v_item_chilli_gobi;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_chilli_gobi, 'Spice Level', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Mild', 0.00, 1),
        (v_grp_id, 'Medium', 0.00, 2),
        (v_grp_id, 'Spicy', 0.00, 3),
        (v_grp_id, 'Extra Spicy', 0.00, 4);

    -- Chicken 65 (In Chicken Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_chicken,
        'Chicken 65',
        'Succulent boneless chicken chunks marinated in fiery South Indian spices, deep fried and garnished with curry leaves and fried green chillies.',
        279.00,
        'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80',
        'non-veg',
        true,
        18
    ) RETURNING id INTO v_item_chicken_65;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_chicken_65, 'Spice Level', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Medium', 0.00, 1),
        (v_grp_id, 'Spicy', 0.00, 2),
        (v_grp_id, 'Extra Spicy', 0.00, 3);

    -- Chilli Chicken (In Chicken Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_chicken,
        'Chilli Chicken',
        'Tender chicken pieces tossed with capsicum, slit chillies, spring onions, and garlic dark soy reduction.',
        289.00,
        'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&auto=format&fit=crop&q=80',
        'non-veg',
        true,
        18
    ) RETURNING id INTO v_item_chilli_chicken;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_chilli_chicken, 'Style', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Dry', 0.00, 1),
        (v_grp_id, 'Semi-Gravy', 20.00, 2);

    -- Veg Fried Rice (In Fried Rice Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_fried_rice,
        'Veg Fried Rice',
        'Wok-tossed aromatic basmati rice with finely chopped carrots, French beans, baby corn, and scallions in light soy seasoning.',
        219.00,
        'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        15
    ) RETURNING id INTO v_item_veg_fried_rice;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_veg_fried_rice, 'Spice Level', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Mild', 0.00, 1),
        (v_grp_id, 'Medium', 0.00, 2),
        (v_grp_id, 'Spicy', 0.00, 3),
        (v_grp_id, 'Extra Spicy', 0.00, 4);

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_veg_fried_rice, 'Add-ons', false, true, 2) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Extra vegetables', 30.00, 1),
        (v_grp_id, 'Extra paneer', 50.00, 2);

    -- Chicken Fried Rice (In Fried Rice Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_fried_rice,
        'Chicken Fried Rice',
        'Classic Indo-Chinese wok-tossed rice with shredded roast chicken, egg ribbons, and fresh herbs.',
        269.00,
        'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80',
        'non-veg',
        true,
        18
    ) RETURNING id INTO v_item_chicken_fried_rice;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_chicken_fried_rice, 'Spice Level', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Mild', 0.00, 1),
        (v_grp_id, 'Medium', 0.00, 2),
        (v_grp_id, 'Spicy', 0.00, 3),
        (v_grp_id, 'Extra Spicy', 0.00, 4);

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_chicken_fried_rice, 'Add-ons', false, true, 2) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Extra egg', 20.00, 1),
        (v_grp_id, 'Extra chicken', 80.00, 2);

    -- Schezwan Fried Rice (In Fried Rice Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_fried_rice,
        'Schezwan Fried Rice',
        'Spicy wok-fried rice tossed with house-made fiery Sichuan pepper sauce, celery, and crisp vegetables.',
        239.00,
        'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        16
    ) RETURNING id INTO v_item_schezwan_fried_rice;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_schezwan_fried_rice, 'Type', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Veg', 0.00, 1),
        (v_grp_id, 'Egg', 20.00, 2),
        (v_grp_id, 'Chicken', 60.00, 3);

    -- Veg Noodles (In Noodles Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_noodles,
        'Veg Noodles',
        'Hakka noodles stir-fried with shredded cabbage, bell peppers, carrots, and spring onions with a hint of garlic oil.',
        209.00,
        'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        15
    ) RETURNING id INTO v_item_veg_noodles;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_veg_noodles, 'Spice Level', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Mild', 0.00, 1),
        (v_grp_id, 'Medium', 0.00, 2),
        (v_grp_id, 'Spicy', 0.00, 3);

    -- Chicken Noodles (In Noodles Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_noodles,
        'Chicken Noodles',
        'Soft Hakka noodles wok-tossed with tender chicken slices, scrambled egg, and garden greens.',
        259.00,
        'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=80',
        'non-veg',
        true,
        16
    ) RETURNING id INTO v_item_chicken_noodles;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_chicken_noodles, 'Add-ons', false, true, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Extra chicken', 80.00, 1),
        (v_grp_id, 'Extra egg', 20.00, 2);

    -- White Sauce Pasta (In Pasta Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_pasta,
        'White Sauce Pasta',
        'Creamy Alfredo penne pasta loaded with mushrooms, sweet corn, Italian herbs, and rich melted mozzarella.',
        269.00,
        'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        18
    ) RETURNING id INTO v_item_white_pasta;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_white_pasta, 'Add-ons', false, true, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Extra cheese', 40.00, 1),
        (v_grp_id, 'Add grilled chicken', 70.00, 2);

    -- Red Sauce Pasta (In Pasta Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_pasta,
        'Red Sauce Pasta',
        'Penne pasta tossed in our slow-cooked zesty tomato-basil marinara with olives, peppers, and parmesan.',
        249.00,
        'https://images.unsplash.com/photo-1621996346565-e3d5d6281691?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        18
    ) RETURNING id INTO v_item_red_pasta;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_red_pasta, 'Add-ons', false, true, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Extra cheese', 40.00, 1),
        (v_grp_id, 'Add grilled chicken', 70.00, 2);

    -- Fresh Lime Soda (In Beverages Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_beverages,
        'Fresh Lime Soda',
        'Chilled sparkling soda with freshly squeezed lime, mint sprig, and your choice of flavor.',
        79.00,
        'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        5
    ) RETURNING id INTO v_item_lime_soda;

    INSERT INTO option_groups (menu_item_id, name, is_required, allow_multiple, display_order)
    VALUES (v_item_lime_soda, 'Preparation', true, false, 1) RETURNING id INTO v_grp_id;
    INSERT INTO options (option_group_id, name, additional_price, display_order) VALUES
        (v_grp_id, 'Sweet', 0.00, 1),
        (v_grp_id, 'Salted', 0.00, 2),
        (v_grp_id, 'Sweet & Salted Mix', 0.00, 3);

    -- Coca-Cola (In Beverages Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_beverages,
        'Coca-Cola',
        'Chilled 330ml can of Coca-Cola served with ice cubes and lemon wedge.',
        59.00,
        'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        3
    ) RETURNING id INTO v_item_coke;

    -- Mineral Water (In Beverages Category)
    INSERT INTO menu_items (category_id, name, description, price, image_url, food_type, is_available, preparation_time)
    VALUES (
        v_cat_beverages,
        'Mineral Water',
        '1 Liter packaged natural mineral drinking water bottle.',
        35.00,
        'https://images.unsplash.com/photo-1559839914-17aae19cec71?w=600&auto=format&fit=crop&q=80',
        'veg',
        true,
        2
    ) RETURNING id INTO v_item_water;

END $$;
