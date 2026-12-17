-- Seed initial sample boards & items for Keep

INSERT OR IGNORE INTO boards (id, title, icon, color, cover_url, status, pinned, created_at, updated_at) VALUES
('b-gamedev', 'Game Dev Ideas', 'gamepad', '#4A6B41', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80', 'active', 1, '2026-12-10T08:00:00Z', '2026-12-17T14:30:00Z'),
('b-travel', 'Travel Bucket List', 'plane', '#3B82A6', NULL, 'active', 0, '2026-12-08T09:00:00Z', '2026-12-16T10:00:00Z'),
('b-study', 'Study & Learn', 'graduation-cap', '#6B8E5E', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80', 'active', 0, '2026-12-06T11:00:00Z', '2026-12-16T15:00:00Z'),
('b-work', 'Work Project', 'briefcase', '#D97706', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80', 'active', 0, '2026-12-05T07:30:00Z', '2026-12-14T16:00:00Z'),
('b-ideas', 'Ideas & Inspiration', 'lightbulb', '#F59E0B', NULL, 'active', 0, '2026-12-04T12:00:00Z', '2026-12-14T11:00:00Z'),
('b-media', 'Media Collection', 'film', '#C44569', NULL, 'active', 0, '2026-12-02T14:00:00Z', '2026-12-13T09:00:00Z'),
('b-personal', 'Personal Life', 'heart', '#D65378', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=80', 'active', 0, '2026-12-01T06:00:00Z', '2026-12-13T18:00:00Z');

INSERT OR IGNORE INTO items (id, board_id, type, title, url, content, thumb_url, duration, size_bytes, done, position, created_at, updated_at) VALUES
('i-gd-1', 'b-gamedev', 'task', 'Prototype scene', NULL, NULL, NULL, NULL, 128, 1, 0, '2026-12-10T08:10:00Z', '2026-12-17T14:00:00Z'),
('i-gd-2', 'b-gamedev', 'task', 'Balance gameplay', NULL, NULL, NULL, NULL, 128, 1, 1, '2026-12-10T08:15:00Z', '2026-12-17T14:10:00Z'),
('i-gd-3', 'b-gamedev', 'task', 'Prepare assets', NULL, NULL, NULL, NULL, 128, 0, 2, '2026-12-10T08:20:00Z', '2026-12-17T14:20:00Z'),
('i-gd-4', 'b-gamedev', 'link', 'Dream Bigger — Game Ideas & Assets', 'https://itch.io/game-assets', 'รวม asset และไอเดียฉากปราสาทแฟนตาซี', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80', NULL, 240000, 0, 3, '2026-12-11T09:00:00Z', '2026-12-17T14:30:00Z'),

('i-tr-1', 'b-travel', 'image', 'Kyoto Sakura Pagoda', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80', 'ทริปญี่ปุ่น ซากุระ เกียวโต', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80', NULL, 420000, 0, 0, '2026-12-08T09:10:00Z', '2026-12-16T10:00:00Z'),
('i-tr-2', 'b-travel', 'image', 'Miyajima Torii Gate', 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=600&q=80', 'เสาโทริอิกลางน้ำ', 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=600&q=80', NULL, 380000, 0, 1, '2026-12-08T09:20:00Z', '2026-12-16T10:00:00Z'),
('i-tr-3', 'b-travel', 'image', 'Swiss Alpine Lake', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=600&q=80', 'ทะเลสาบภูเขาหิมะ', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=600&q=80', NULL, 410000, 0, 2, '2026-12-08T09:30:00Z', '2026-12-16T10:00:00Z'),
('i-tr-4', 'b-travel', 'image', 'Mount Fuji Morning', 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=600&q=80', 'ฟูจิยามเช้า', 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=600&q=80', NULL, 390000, 0, 3, '2026-12-08T09:40:00Z', '2026-12-16T10:00:00Z'),

('i-st-1', 'b-study', 'video', 'Clean Code Best Practices', 'https://www.youtube.com/watch?v=7EmboKQH8lM', 'สรุปหลักการเขียนโค้ดให้อ่านง่ายและดูแลระยะยาว', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80', '12:34', 180000, 0, 0, '2026-12-06T11:10:00Z', '2026-12-16T15:00:00Z'),
('i-st-2', 'b-study', 'task', 'Read the article', NULL, NULL, NULL, NULL, 64, 1, 1, '2026-12-06T11:20:00Z', '2026-12-16T15:00:00Z'),
('i-st-3', 'b-study', 'task', 'Watch the video', NULL, NULL, NULL, NULL, 64, 1, 2, '2026-12-06T11:25:00Z', '2026-12-16T15:00:00Z'),
('i-st-4', 'b-study', 'task', 'Take notes', NULL, NULL, NULL, NULL, 64, 0, 3, '2026-12-06T11:30:00Z', '2026-12-16T15:00:00Z'),

('i-wk-1', 'b-work', 'task', 'Design UI Mockup', NULL, NULL, NULL, NULL, 64, 1, 0, '2026-12-05T08:00:00Z', '2026-12-14T16:00:00Z'),
('i-wk-2', 'b-work', 'task', 'Review with team', NULL, NULL, NULL, NULL, 64, 0, 1, '2026-12-05T08:10:00Z', '2026-12-14T16:00:00Z'),
('i-wk-3', 'b-work', 'task', 'Prepare presentation', NULL, NULL, NULL, NULL, 64, 0, 2, '2026-12-05T08:20:00Z', '2026-12-14T16:00:00Z'),
('i-wk-4', 'b-work', 'link', 'Cloudflare D1 Documentation', 'https://developers.cloudflare.com/d1/', 'คู่มือฐานข้อมูล SQLite บน Edge', NULL, NULL, 512, 0, 3, '2026-12-05T09:00:00Z', '2026-12-14T16:00:00Z'),

('i-id-1', 'b-ideas', 'image', 'Cozy Reading Nook', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80', 'มุมอ่านหนังสืออบอุ่น', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80', NULL, 310000, 0, 0, '2026-12-04T12:10:00Z', '2026-12-14T11:00:00Z'),
('i-id-2', 'b-ideas', 'image', 'Pastel Peony Palette', 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=80', 'โทนสีชมพู-ลาเวนเดอร์', 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=80', NULL, 280000, 0, 1, '2026-12-04T12:20:00Z', '2026-12-14T11:00:00Z'),
('i-id-3', 'b-ideas', 'image', 'Night City Neon Mood', 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=600&q=80', 'แสงไฟเมืองตอนกลางคืน', 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=600&q=80', NULL, 340000, 0, 2, '2026-12-04T12:30:00Z', '2026-12-14T11:00:00Z'),
('i-id-4', 'b-ideas', 'note', 'ไอเดียทำ Second Brain ส่วนตัว', NULL, 'แทนการส่งลิงก์เข้าแชทตัวเองแล้วเลื่อนหาไม่เจอ แยกหมวดด้วยภาพปกและ Checklist', NULL, NULL, 512, 0, 3, '2026-12-04T13:00:00Z', '2026-12-14T11:00:00Z'),

('i-md-1', 'b-media', 'video', 'Alpine Drone Footage', 'https://vimeo.com/76979871', 'วิดีโอภูเขาและทะเลสาบ 4K', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', '0:45', 450000, 0, 0, '2026-12-02T14:10:00Z', '2026-12-13T09:00:00Z'),
('i-md-2', 'b-media', 'file', 'Project.zip', 'https://example.com/files/project.zip', 'ไฟล์งานต้นฉบับพร้อมฟอนต์และไอคอน', NULL, NULL, 25165824, 0, 1, '2026-12-02T14:20:00Z', '2026-12-13T09:00:00Z'),
('i-md-3', 'b-media', 'image', 'Twilight Horizon', 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=600&q=80', 'ท้องฟ้าหลังพระอาทิตย์ตก', 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=600&q=80', NULL, 320000, 0, 2, '2026-12-02T14:30:00Z', '2026-12-13T09:00:00Z'),

('i-ps-1', 'b-personal', 'task', 'Workout 30 min', NULL, NULL, NULL, NULL, 64, 1, 0, '2026-12-01T06:10:00Z', '2026-12-13T18:00:00Z'),
('i-ps-2', 'b-personal', 'task', 'Healthy meal', NULL, NULL, NULL, NULL, 64, 1, 1, '2026-12-01T06:20:00Z', '2026-12-13T18:00:00Z'),
('i-ps-3', 'b-personal', 'task', 'Read a book', NULL, NULL, NULL, NULL, 64, 0, 2, '2026-12-01T06:30:00Z', '2026-12-13T18:00:00Z'),
('i-ps-4', 'b-personal', 'task', 'Plan next trip', NULL, NULL, NULL, NULL, 64, 0, 3, '2026-12-01T06:40:00Z', '2026-12-13T18:00:00Z');
