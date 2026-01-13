const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Mock data - Không cần database
const products = [
    {
        id: 1,
        name: "Áo Phông Cotton",
        type: "t-shirt",
        description: "Áo phông chất lượng cao, cotton 100%, thấm hút tốt",
        price: 159000,
        colors: ["#FFFFFF", "#000000", "#FF6B6B", "#4ECDC4"],
        sizes: ["S", "M", "L", "XL"],
        features: ["Cotton 100%", "Co giãn 4 chiều", "In kỹ thuật số"]
    },
    {
        id: 2,
        name: "Sweater Mùa Đông",
        type: "sweater",
        description: "Sweater ấm áp, chất liệu len pha, giữ nhiệt tốt",
        price: 349000,
        colors: ["#808080", "#000000", "#A52A2A", "#003366"],
        sizes: ["M", "L", "XL", "XXL"],
        features: ["Len pha cotton", "Giữ nhiệt", "Kiểu dáng unisex"]
    },
    {
        id: 3,
        name: "Hoodie Thể Thao",
        type: "hoodie",
        description: "Hoodie năng động, có mũ trùm, chất liệu nỉ mềm",
        price: 429000,
        colors: ["#000000", "#808080", "#78866B", "#FFD1DC"],
        sizes: ["L", "XL", "XXL"],
        features: ["Nỉ mềm", "Có mũ trùm", "Túi kangaroo"]
    }
];

// API lấy danh sách sản phẩm
app.get('/api/products', (req, res) => {
    res.json(products);
});

// API lấy sản phẩm theo loại
app.get('/api/products/:type', (req, res) => {
    const type = req.params.type;
    const filteredProducts = products.filter(p => p.type === type);
    res.json(filteredProducts);
});

// API lấy chi tiết sản phẩm
app.get('/api/product/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const product = products.find(p => p.id === id);
    
    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ error: 'Product not found' });
    }
});

// API lưu thiết kế (mock)
app.post('/api/save-design', (req, res) => {
    const design = req.body;
    console.log('Design saved:', design);
    res.json({ 
        success: true, 
        message: 'Design saved successfully',
        designId: Date.now() 
    });
});

// Khởi động server
app.listen(PORT, () => {
    console.log(`✅ Backend đang chạy tại: http://localhost:${PORT}`);
    console.log(`📦 API Products: http://localhost:${PORT}/api/products`);
    console.log(`🎨 Thiết kế: Mở file simple-demo.html trong trình duyệt`);
});