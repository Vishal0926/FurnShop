const Product = require('../models/Product');

// Get all products with filtering and search
exports.getProducts = async (req, res) => {
    try {
        const { category, search } = req.query;
        let query = {};

        if (category) {
            query.category = category;
        }

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const products = await Product.find(query);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get product by ID
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid product ID' });
        }
        res.status(500).json({ message: error.message });
    }
};

// Get categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a product
exports.createProduct = async (req, res) => {
    try {
        const { name, category, price, description, image } = req.body;

        if (!name || !category || price === undefined || price === '' || !description || !image) {
            return res.status(400).json({ message: 'All product fields are required' });
        }

        const numericPrice = Number(price);
        if (Number.isNaN(numericPrice) || numericPrice < 0) {
            return res.status(400).json({ message: 'Price must be a valid non-negative number' });
        }

        const product = new Product({
            name: name.trim(),
            category,
            price: numericPrice,
            description: description.trim(),
            image: image.trim()
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: error.message });
    }
};

// Update a product
exports.updateProduct = async (req, res) => {
    try {
        const { name, category, price, description, image } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            if (price !== undefined && price !== '') {
                const numericPrice = Number(price);
                if (Number.isNaN(numericPrice) || numericPrice < 0) {
                    return res.status(400).json({ message: 'Price must be a valid non-negative number' });
                }
                product.price = numericPrice;
            }

            product.name = name !== undefined ? name.trim() : product.name;
            product.category = category ?? product.category;
            product.description = description !== undefined ? description.trim() : product.description;
            product.image = image !== undefined ? image.trim() : product.image;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: error.message });
    }
};

// Delete a product
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid product ID' });
        }
        res.status(500).json({ message: error.message });
    }
};
