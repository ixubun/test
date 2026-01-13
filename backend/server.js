const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Kết nối MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ixubun-studio', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB');
});

// Định nghĩa Schema
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['t-shirt', 'sweater', 'hoodie'], required: true },
    description: { type: String, required: true },
    basePrice: { type: Number, required: true },
    colors: [{ type: String }],
    sizes: [{ type: String }],
    features: [{ type: String }],
    images: [{ type: String }],
    designTemplates: [{
        name: String,
        image: String,
        category: String
    }],
    createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.model('Product', productSchema);

// API Routes
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/products/:type', async (req, res) => {
    try {
        const products = await Product.find({ type: req.params.type });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/product/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Khởi tạo dữ liệu mẫu
app.post('/api/seed-data', async (req, res) => {
    try {
        const sampleProducts = [
            {
                name: "Áo Phông Cơ Bản",
                type: "t-shirt",
                description: "Áo phông chất lượng cao, chất liệu cotton 100%, co giãn tốt, thấm hút mồ hôi",
                basePrice: 150000,
                colors: ["Trắng", "Đen", "Xám", "Xanh Navy", "Đỏ"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                features: ["Cotton 100%", "Co giãn 4 chiều", "In hình chất lượng cao", "Form chuẩn"],
                images: ["tshirt-white.jpg", "tshirt-black.jpg"],
                designTemplates: [
                    { name: "Họa tiết trừu tượng", image: "design1.png", category: "abstract" },
                    { name: "Logo ixubuN", image: "design2.png", category: "logo" },
                    { name: "Hình động vật", image: "design3.png", category: "animal" }
                ]
            },
            {
                name: "Sweater Mùa Đông",
                type: "sweater",
                description: "Sweater ấm áp cho mùa đông, chất liệu len pha cotton, giữ nhiệt tốt",
                basePrice: 350000,
                colors: ["Xám", "Đen", "Nâu", "Xanh đậm"],
                sizes: ["S", "M", "L", "XL"],
                features: ["Len pha cotton", "Giữ nhiệt tốt", "Kiểu dáng thời trang", "Bền màu"],
                images: ["sweater-gray.jpg", "sweater-black.jpg"],
                designTemplates: [
                    { name: "Họa tiết Scandinavian", image: "design4.png", category: "pattern" },
                    { name: "Chữ cách điệu", image: "design5.png", category: "text" }
                ]
            },
            {
                name: "Hoodie Thể Thao",
                type: "hoodie",
                description: "Hoodie thể thao năng động, có mũ trùm, chất liệu nỉ mềm mại",
                basePrice: 450000,
                colors: ["Đen", "Xám", "Xanh rêu", "Hồng pastel"],
                sizes: ["M", "L", "XL", "XXL"],
                features: ["Chất liệu nỉ mềm", "Có mũ trùm", "Túi kangaroo", "Co giãn tốt"],
                images: ["hoodie-black.jpg", "hoodie-gray.jpg"],
                designTemplates: [
                    { name: "Hình graffiti", image: "design6.png", category: "street" },
                    { name: "Logo thể thao", image: "design7.png", category: "sport" }
                ]
            }
        ];

        await Product.deleteMany({});
        await Product.insertMany(sampleProducts);
        
        res.json({ message: 'Sample data created successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});