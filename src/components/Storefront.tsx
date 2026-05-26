"use client";

import React, { useState, useMemo } from "react";
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  Check, 
  ChevronRight,
  Sparkles,
  ArrowRight,
  Menu
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: any; // Decimal type from Prisma
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  isFeatured: boolean;
  category: Category;
}

interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

interface StorefrontProps {
  initialProducts: Product[];
  categories: Category[];
}

const ProductImage = ({ product }: { product: Product }) => {
  const [imgError, setImgError] = useState(false);
  const hasImage = product.images && product.images.length > 0;

  if (!hasImage || imgError) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-zinc-100 dark:bg-zinc-950">
        <div className="h-28 w-28 rounded-2xl bg-zinc-200/80 shadow-md flex items-center justify-center border border-zinc-300 dark:bg-zinc-800 dark:border-zinc-700 mb-4 transition-transform group-hover:scale-105 duration-500">
          <ShoppingBag className="h-10 w-10 text-zinc-500 dark:text-zinc-400" />
        </div>
        <span className="text-[10px] font-bold tracking-widest text-zinc-400 dark:text-zinc-500 uppercase">FABRIKS DESIGN</span>
      </div>
    );
  }

  return (
    <img
      src={product.images[0]}
      alt={product.name}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setImgError(true)}
    />
  );
};

export default function Storefront({ initialProducts, categories }: StorefrontProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSize, setActiveSize] = useState<Record<string, string>>({});
  const [activeColor, setActiveColor] = useState<Record<string, string>>({});
  const [notification, setNotification] = useState<string | null>(null);

  // Set default size and color for products if not selected yet
  const getSelectedSize = (productId: string, sizes: string[]) => {
    return activeSize[productId] || sizes[0] || "M";
  };

  const getSelectedColor = (productId: string, colors: string[]) => {
    return activeColor[productId] || colors[0] || "Black";
  };

  // Show temp notification
  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Cart operations
  const addToCart = (product: Product) => {
    const size = getSelectedSize(product.id, product.sizes);
    const color = getSelectedColor(product.id, product.colors);

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && item.size === size && item.color === color
      );

      if (existingIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingIndex].quantity += 1;
        return newCart;
      }

      return [...prevCart, { product, quantity: 1, size, color }];
    });

    triggerNotification(`Added ${product.name} (${size} / ${color}) to cart`);
  };

  const updateQuantity = (productIndex: number, delta: number) => {
    setCart((prevCart) => {
      const newCart = [...prevCart];
      const item = newCart[productIndex];
      const newQty = item.quantity + delta;
      
      if (newQty <= 0) {
        newCart.splice(productIndex, 1);
      } else {
        newCart[productIndex] = { ...item, quantity: newQty };
      }
      return newCart;
    });
  };

  const removeFromCart = (productIndex: number) => {
    setCart((prevCart) => prevCart.filter((_, idx) => idx !== productIndex));
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.product.price.toString());
      return total + price * item.quantity;
    }, 0);
  }, [cart]);

  // Wishlist operations
  const toggleWishlist = (product: Product) => {
    setWishlist((prevWishlist) => {
      const exists = prevWishlist.some((item) => item.id === product.id);
      if (exists) {
        triggerNotification(`Removed ${product.name} from wishlist`);
        return prevWishlist.filter((item) => item.id !== product.id);
      } else {
        triggerNotification(`Added ${product.name} to wishlist`);
        return [...prevWishlist, product];
      }
    });
  };

  // Filter products
  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      const matchesCategory = selectedCategory === "all" || product.category.slug === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.category.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [initialProducts, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-black text-white px-4 py-3 rounded-xl shadow-2xl border border-zinc-800 animate-in fade-in slide-in-from-bottom-4 duration-300 dark:bg-zinc-900 dark:border-zinc-700">
          <Check className="h-4 w-4 text-emerald-400" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-zinc-200/80 transition-all dark:bg-zinc-950/70 dark:border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4 md:gap-8">
            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-1 -ml-1 text-zinc-600 dark:text-zinc-400"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Logo */}
            <a href="#" className="text-xl font-bold tracking-widest text-black dark:text-white uppercase flex items-center gap-1.5">
              <span>FABRIKS</span>
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>
            </a>

            {/* Desktop Categories quick links */}
            <nav className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => setSelectedCategory("all")}
                className={`text-sm font-medium transition-colors hover:text-indigo-600 ${selectedCategory === "all" ? "text-indigo-600" : "text-zinc-500 dark:text-zinc-400"}`}
              >
                Shop All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`text-sm font-medium transition-colors hover:text-indigo-600 ${selectedCategory === cat.slug ? "text-indigo-600" : "text-zinc-500 dark:text-zinc-400"}`}
                >
                  {cat.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Search Bar & Action Buttons */}
          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search premium wear..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 md:w-64 pl-9 pr-4 py-2 rounded-full border border-zinc-200 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-transparent dark:bg-zinc-900 dark:border-zinc-800 dark:focus:ring-zinc-700"
              />
            </div>

            {/* Wishlist Button */}
            <button 
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 text-zinc-600 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-6 w-6" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag className="h-6 w-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* User Profile */}
            <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-700 font-semibold text-xs border border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700">
              <User className="h-4 w-4" />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-zinc-900 text-white py-24 sm:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(79,70,229,0.15),transparent_50%)]"></div>
        <div className="absolute -left-12 -top-12 h-64 w-64 rounded-full bg-indigo-900/10 blur-3xl"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold tracking-wider uppercase mb-6">
              <Sparkles className="h-3 w-3" />
              New Collection Available
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 uppercase leading-[1.1]">
              Crafted For <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-indigo-400 to-indigo-100">
                Modern Aesthetics
              </span>
            </h1>
            <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed mb-8 max-w-lg">
              Discover a curated line of ultra-comfortable essentials, heavyweight cotton hoodies, and premium outerwear designed to complement your daily structure.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-2 bg-white text-zinc-950 font-semibold px-6 py-3 rounded-full hover:bg-zinc-200 transition-colors"
              >
                Browse Catalog
                <ArrowRight className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setSelectedCategory("winter-wear")}
                className="inline-flex items-center gap-2 bg-zinc-800 border border-zinc-700 text-zinc-100 font-semibold px-6 py-3 rounded-full hover:bg-zinc-700 transition-colors"
              >
                Winter Wear
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Shop Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Categories Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-zinc-200 pb-6 dark:border-zinc-800">
          <div>
            <h2 className="text-2xl font-bold tracking-tight uppercase text-zinc-950 dark:text-zinc-50">Our Collections</h2>
            <p className="text-sm text-zinc-500 mt-1 dark:text-zinc-400">Filter through our high-performance design lines.</p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
                selectedCategory === "all"
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
                  selectedCategory === cat.slug
                    ? "bg-black text-white dark:bg-white dark:text-black"
                    : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search filter banner */}
        {searchQuery && (
          <div className="mb-8 flex items-center justify-between bg-zinc-100 px-4 py-2.5 rounded-lg dark:bg-zinc-900 text-sm">
            <span>Showing results for "<strong>{searchQuery}</strong>" ({filteredProducts.length} items found)</span>
            <button onClick={() => setSearchQuery("")} className="text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50">Clear</button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white border border-zinc-200 rounded-2xl dark:bg-zinc-900 dark:border-zinc-800">
            <h3 className="text-lg font-semibold mb-2">No items found</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Try refining your search query or filter settings.</p>
            <button 
              onClick={() => { setSelectedCategory("all"); setSearchQuery(""); }}
              className="bg-black text-white px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider dark:bg-white dark:text-black"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredProducts.map((product) => {
              const currentSize = getSelectedSize(product.id, product.sizes);
              const currentColor = getSelectedColor(product.id, product.colors);

              return (
                <div key={product.id} className="group relative flex flex-col bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-zinc-300 transition-all duration-300 dark:bg-zinc-900 dark:border-zinc-950">
                  
                  {/* Heart button */}
                  <button 
                    onClick={() => toggleWishlist(product)}
                    className={`absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm shadow-md transition-colors ${
                      wishlist.some(item => item.id === product.id) ? "text-red-500" : "text-zinc-400 hover:text-red-500"
                    }`}
                  >
                    <Heart className="h-4.5 w-4.5 fill-current" />
                  </button>

                  {/* Product Image */}
                  <div className="relative aspect-[4/5] bg-zinc-100 overflow-hidden dark:bg-zinc-950">
                    <ProductImage product={product} />
                  </div>

                  {/* Product Details */}
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1 dark:text-zinc-500">
                      {product.category.name}
                    </span>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                      {product.name}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 flex-1 leading-relaxed">
                      {product.description.length > 90 ? `${product.description.slice(0, 90)}...` : product.description}
                    </p>

                    {/* Selector Area */}
                    <div className="mb-4 space-y-3">
                      {/* Color Selector */}
                      <div>
                        <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 block mb-1.5 uppercase">Color: {currentColor}</span>
                        <div className="flex gap-2">
                          {product.colors.map((color) => (
                            <button
                              key={color}
                              onClick={() => setActiveColor(prev => ({ ...prev, [product.id]: color }))}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-medium border transition-all ${
                                currentColor === color
                                  ? "bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-50 dark:border-zinc-50 dark:text-zinc-950"
                                  : "bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-300"
                              }`}
                            >
                              {color}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Size Selector */}
                      <div>
                        <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 block mb-1.5 uppercase">Size: {currentSize}</span>
                        <div className="flex gap-2">
                          {product.sizes.map((size) => (
                            <button
                              key={size}
                              onClick={() => setActiveSize(prev => ({ ...prev, [product.id]: size }))}
                              className={`h-7 w-7 flex items-center justify-center rounded-md text-[10px] font-semibold border transition-all ${
                                currentSize === size
                                  ? "bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-50 dark:border-zinc-50 dark:text-zinc-950"
                                  : "bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-300"
                              }`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Price and Add button */}
                    <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800/60 mt-auto">
                      <span className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                        ${parseFloat(product.price.toString()).toFixed(2)}
                      </span>
                      <button
                        onClick={() => addToCart(product)}
                        className="bg-black hover:bg-zinc-800 text-white font-semibold text-xs py-2 px-4 rounded-full transition-colors tracking-wide dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Cart Drawer Panel */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setIsCartOpen(false)}></div>
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col dark:bg-zinc-900 animate-in slide-in-from-right duration-300">
              {/* Header */}
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <h2 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-indigo-600" />
                  Your Bag
                </h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="h-16 w-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4 dark:bg-zinc-850">
                      <ShoppingBag className="h-8 w-8 text-zinc-400" />
                    </div>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">Your shopping cart is empty.</p>
                    <button 
                      onClick={() => setIsCartOpen(false)} 
                      className="mt-4 text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-4 bg-zinc-50 p-4 rounded-xl dark:bg-zinc-850/50 border border-zinc-100 dark:border-zinc-800">
                      {/* Thumbnail mock */}
                      <div className="h-20 w-20 bg-zinc-200 rounded-lg flex items-center justify-center shrink-0 dark:bg-zinc-800">
                        <ShoppingBag className="h-6 w-6 text-zinc-400" />
                      </div>
                      
                      {/* Details */}
                      <div className="flex-1 flex flex-col">
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-snug">{item.product.name}</h4>
                        <span className="text-[10px] text-zinc-400 font-medium mt-0.5">{item.size} / {item.color}</span>
                        
                        <div className="flex items-center justify-between mt-auto">
                          {/* Quantity control */}
                          <div className="flex items-center border border-zinc-200 rounded-lg dark:border-zinc-700 bg-white dark:bg-zinc-800">
                            <button onClick={() => updateQuantity(idx, -1)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-750">
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                            <button onClick={() => updateQuantity(idx, 1)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-750">
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="text-sm font-bold">${(parseFloat(item.product.price.toString()) * item.quantity).toFixed(2)}</span>
                            <button onClick={() => removeFromCart(idx)} className="text-zinc-400 hover:text-red-500">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              {cart.length > 0 && (
                <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="flex items-center justify-between text-base font-bold mb-4">
                    <span>Subtotal</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mb-6 dark:text-zinc-400">Shipping and taxes calculated at checkout.</p>
                  
                  <button 
                    onClick={() => triggerNotification("Redirecting to checkout demo...")}
                    className="w-full bg-black hover:bg-zinc-800 text-white font-bold py-3 rounded-full text-center text-xs uppercase tracking-widest transition-colors dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Wishlist Drawer Panel */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setIsWishlistOpen(false)}></div>
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col dark:bg-zinc-900 animate-in slide-in-from-right duration-300">
              {/* Header */}
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <h2 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500 fill-current" />
                  Your Wishlist
                </h2>
                <button onClick={() => setIsWishlistOpen(false)} className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {wishlist.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="h-16 w-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4 dark:bg-zinc-850">
                      <Heart className="h-8 w-8 text-zinc-400" />
                    </div>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">Your wishlist is empty.</p>
                  </div>
                ) : (
                  wishlist.map((product) => (
                    <div key={product.id} className="flex gap-4 bg-zinc-50 p-4 rounded-xl dark:bg-zinc-850/50 border border-zinc-100 dark:border-zinc-800">
                      <div className="h-20 w-20 bg-zinc-200 rounded-lg flex items-center justify-center shrink-0 dark:bg-zinc-800">
                        <ShoppingBag className="h-6 w-6 text-zinc-400" />
                      </div>
                      
                      <div className="flex-1 flex flex-col">
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-snug">{product.name}</h4>
                        <span className="text-[10px] text-zinc-450 font-bold">${parseFloat(product.price.toString()).toFixed(2)}</span>
                        
                        <div className="flex items-center justify-between mt-auto">
                          <button 
                            onClick={() => { addToCart(product); toggleWishlist(product); }}
                            className="bg-zinc-900 text-white hover:bg-zinc-800 text-[10px] font-bold py-1.5 px-3 rounded-full transition-colors dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                          >
                            Add to Bag
                          </button>
                          
                          <button onClick={() => toggleWishlist(product)} className="text-zinc-400 hover:text-red-500 text-xs">
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden md:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setIsMobileMenuOpen(false)}></div>
          
          <div className="absolute inset-y-0 left-0 max-w-xs w-full flex">
            <div className="w-full bg-white shadow-2xl flex flex-col dark:bg-zinc-900 animate-in slide-in-from-left duration-300">
              {/* Header */}
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xl font-bold tracking-widest uppercase">FABRIKS</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex flex-col p-6 space-y-6">
                <button 
                  onClick={() => { setSelectedCategory("all"); setIsMobileMenuOpen(false); }}
                  className={`text-left text-lg font-medium transition-colors ${selectedCategory === "all" ? "text-indigo-600" : "text-zinc-700 dark:text-zinc-300"}`}
                >
                  Shop All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.slug); setIsMobileMenuOpen(false); }}
                    className={`text-left text-lg font-medium transition-colors ${selectedCategory === cat.slug ? "text-indigo-600" : "text-zinc-700 dark:text-zinc-300"}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-zinc-900 text-zinc-400 border-t border-zinc-800 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div>
              <span className="text-lg font-bold tracking-widest text-white block mb-4 uppercase">FABRIKS</span>
              <p className="text-xs leading-relaxed max-w-xs text-zinc-500">
                Premium, contemporary outerwear and wardrobe essentials crafted with meticulous attention to detail.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Customer Support</h4>
              <ul className="space-y-2 text-xs">
                <li><a href="#" className="hover:text-white transition-colors">Contact Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Information</h4>
              <ul className="space-y-2 text-xs">
                <li><a href="#" className="hover:text-white transition-colors">Our Story</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Sustainability</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Stores</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Newsletter</h4>
              <p className="text-xs text-zinc-500 mb-4">Subscribe to receive early releases and exclusive insights.</p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="bg-zinc-800 border border-zinc-700 text-xs rounded-l-full px-4 py-2 text-white focus:outline-none focus:border-zinc-600 flex-1"
                />
                <button className="bg-white text-zinc-950 font-bold text-xs px-4 rounded-r-full hover:bg-zinc-200 transition-colors uppercase">
                  Join
                </button>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-zinc-850 flex flex-col sm:flex-row items-center justify-between text-[10px] text-zinc-600">
            <span>&copy; {new Date().getFullYear()} FABRIKS Inc. All rights reserved.</span>
            <div className="flex gap-4 mt-4 sm:mt-0">
              <a href="#" className="hover:text-zinc-400">Privacy Policy</a>
              <a href="#" className="hover:text-zinc-400">Terms of Use</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
