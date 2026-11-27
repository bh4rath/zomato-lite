INSERT INTO restaurants (name, cuisine, area)
SELECT 'Ludhiana Burrito', 'Indian', 'Sector 32'
WHERE NOT EXISTS (
  SELECT 1 FROM restaurants WHERE name = 'Ludhiana Burrito'
);

INSERT INTO reviews (restaurant_id, rating, comment, created_at)
SELECT id, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'
FROM restaurants
WHERE name = 'Ludhiana Burrito'
  AND NOT EXISTS (
    SELECT 1 FROM reviews WHERE restaurant_id = restaurants.id
  );

INSERT INTO reviews (restaurant_id, rating, comment, created_at)
SELECT id, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'
FROM restaurants
WHERE name = 'Ludhiana Burrito'
  AND (SELECT COUNT(*) FROM reviews WHERE restaurant_id = restaurants.id) = 1;

INSERT INTO reviews (restaurant_id, rating, comment, created_at)
SELECT id, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days'
FROM restaurants
WHERE name = 'Ludhiana Burrito'
  AND (SELECT COUNT(*) FROM reviews WHERE restaurant_id = restaurants.id) = 2;
