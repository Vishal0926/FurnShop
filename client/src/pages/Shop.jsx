import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Menu, X } from 'lucide-react';
import API_URL from '../config';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedCategory = searchParams.get('category') || 'All';
    const searchQuery = searchParams.get('search') || '';
    const queryKey = `${selectedCategory}|${searchQuery}`;
    const [loadedKey, setLoadedKey] = useState('');
    const [retryTick, setRetryTick] = useState(0);
    const [error, setError] = useState('');

    // Sidebar state: hidden by default
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const loading = loadedKey !== `${queryKey}|${retryTick}`;

    const fetchProducts = useCallback(() => {
        setError('');
        setRetryTick(t => t + 1);
    }, []);

    useEffect(() => {
        let active = true;
        const params = {};
        if (selectedCategory && selectedCategory !== 'All') {
            params.category = selectedCategory;
        }
        if (searchQuery) {
            params.search = searchQuery;
        }

        axios.get(`${API_URL}/products`, { params })
            .then((res) => {
                if (!active) return;
                setProducts(Array.isArray(res.data) ? res.data : []);
                setError('');
                setLoadedKey(`${queryKey}|${retryTick}`);
            })
            .catch((err) => {
                console.error('Error fetching products:', err);
                if (!active) return;
                setError('Failed to load products. Please try again.');
                setLoadedKey(`${queryKey}|${retryTick}`);
            });

        return () => { active = false; };
    }, [selectedCategory, searchQuery, queryKey, retryTick]);

    const categories = ['All', 'Indoor', 'Outdoor', 'Office', 'Decoration'];

    const handleCategorySelect = (cat) => {
        const nextParams = new URLSearchParams(searchParams);
        if (cat === 'All') {
            nextParams.delete('category');
        } else {
            nextParams.set('category', cat);
        }
        setSearchParams(nextParams);
        setIsSidebarOpen(false);
    };

    const clearFilters = () => {
        setSearchParams({});
        setIsSidebarOpen(false);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-primary">Shop Furniture</h1>

            <div className="flex flex-col md:flex-row gap-8 relative">
                {/* Sidebar Toggle Button (Visible when sidebar is closed) */}
                {!isSidebarOpen && (
                    <div className="md:w-16 flex-shrink-0">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-3 bg-white rounded-lg shadow-md hover:bg-gray-50 text-primary transition-colors flex flex-col items-center gap-1 group"
                            title="Open Filters"
                        >
                            <Menu size={24} />
                            <span className="text-[10px] font-bold group-hover:text-accent">FILTERS</span>
                        </button>
                    </div>
                )}

                {/* Sidebar Filters (Visible when open) */}
                {isSidebarOpen && (
                    <aside className="w-full md:w-1/4 relative z-10">
                        <div className="bg-white p-6 rounded-xl shadow-lg sticky top-24 border border-gray-100">
                            <div className="flex justify-between items-center mb-6 border-b pb-2">
                                <h3 className="text-xl font-bold text-primary">Categories</h3>
                                <button
                                    onClick={() => setIsSidebarOpen(false)}
                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <ul className="space-y-3">
                                {categories.map(cat => (
                                    <li key={cat}>
                                        <button
                                            onClick={() => handleCategorySelect(cat)}
                                            className={`w-full text-left py-3 px-4 rounded-lg transition-all transform hover:translate-x-1 ${selectedCategory === cat
                                                ? 'bg-primary text-white shadow-md'
                                                : 'hover:bg-gray-100 text-gray-600'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                )}

                {/* Product Grid */}
                <main className={`w-full transition-all duration-300 ${isSidebarOpen ? 'md:w-3/4' : 'flex-1'}`}>
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : error ? (
                        <div className="text-center py-16 bg-gray-50 rounded-xl">
                            <p className="text-gray-600 mb-4">{error}</p>
                            <button onClick={fetchProducts} className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-gray-800 transition-colors">Retry</button>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
                                <p className="text-gray-500">Showing {products.length} results</p>
                                <div className="flex items-center gap-2">
                                    {selectedCategory !== 'All' && (
                                        <div className="bg-accent/10 px-3 py-1 rounded-full text-sm text-accent font-medium">
                                            Filter: {selectedCategory}
                                        </div>
                                    )}
                                    {searchQuery && (
                                        <div className="bg-gray-200 px-3 py-1 rounded-full text-sm text-gray-700 font-medium">
                                            Search: "{searchQuery}"
                                        </div>
                                    )}
                                </div>
                            </div>

                            {products.length === 0 ? (
                                <div className="text-center py-20 bg-gray-50 rounded-xl">
                                    <h3 className="text-2xl font-bold text-gray-400">No products found</h3>
                                    <button onClick={clearFilters} className="mt-4 text-accent hover:underline">Clear Filters</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {products.map(product => (
                                        <ProductCard key={product._id} product={product} />
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Shop;
