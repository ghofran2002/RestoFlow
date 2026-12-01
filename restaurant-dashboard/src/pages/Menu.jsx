import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Eye, EyeOff,
  ChefHat, Image as ImageIcon, Search, X,
  UtensilsCrossed, AlertCircle,
} from 'lucide-react';
import { menuApi } from '../api/menu';
import { restaurantsApi } from '../api/restaurants';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';

const Menu = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await restaurantsApi.getMyRestaurant();
      if (!r) {
        setError('Aucun restaurant trouvé');
        setLoading(false);
        return;
      }
      setRestaurant(r);

      const [catRes, prodRes] = await Promise.all([
        menuApi.listCategories(r._id),
        menuApi.listProducts(r._id),
      ]);
      setCategories(catRes.data.categories);
      setProducts(prodRes.data.products);

      if (!selectedCategory && catRes.data.categories.length > 0) {
        setSelectedCategory(catRes.data.categories[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (search) {
      const s = search.toLowerCase();
      if (!p.name.toLowerCase().includes(s) && !p.description?.toLowerCase().includes(s)) {
        return false;
      }
    }
    if (selectedCategory) {
      return p.categoryId?._id === selectedCategory;
    }
    return true;
  });

  const handleToggleAvailability = async (product) => {
    try {
      await menuApi.toggleAvailability(restaurant._id, product._id, !product.isAvailable);
      loadAll();
    } catch (err) {
      setError('Impossible de basculer la disponibilité');
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Supprimer "${product.name}" ?`)) return;
    try {
      await menuApi.deleteProduct(restaurant._id, product._id);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de suppression');
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Supprimer la catégorie "${category.name}" ?`)) return;
    try {
      await menuApi.deleteCategory(restaurant._id, category._id);
      setSelectedCategory(null);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de suppression');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement du menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── Header ───────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="decorative-line" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
              Gestion du menu
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-serif font-bold text-dark">
            {restaurant?.name || 'Mon Menu'}
          </h1>
          <p className="text-gray-500 mt-1">
            {categories.length} catégories · {products.length} produits
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="md"
            icon={Plus}
            onClick={() => setShowCategoryModal(true)}
          >
            Catégorie
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => {
              setEditingProduct(null);
              setShowProductModal(true);
            }}
            disabled={categories.length === 0}
          >
            Nouveau plat
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* ─── Search ───────────────────────────────────── */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un plat..."
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-cream-300 bg-white
                     text-dark placeholder:text-gray-400
                     focus:border-primary-700 focus:ring-2 focus:ring-primary-200
                     transition-all duration-200"
        />
      </div>

      {/* ─── Categories ───────────────────────────────── */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`
            flex-shrink-0 px-5 py-2.5 rounded-xl font-medium text-sm transition-all
            ${selectedCategory === null
              ? 'bg-primary-700 text-white shadow-lg'
              : 'bg-white text-dark border border-cream-300 hover:border-primary-300'
            }
          `}
        >
          Tout
        </button>
        {categories.map((cat) => (
          <motion.div
            key={cat._id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className={`
              group flex-shrink-0 px-5 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center gap-2
              ${selectedCategory === cat._id
                ? 'bg-primary-700 text-white shadow-lg'
                : 'bg-white text-dark border border-cream-300 hover:border-primary-300'
              }
            `}
          >
            <button
              type="button"
              onClick={() => setSelectedCategory(cat._id)}
              className="flex-1"
            >
              {cat.name}
            </button>
            {selectedCategory === cat._id && (
              <button
                type="button"
                onClick={() => {
                  handleDeleteCategory(cat);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {/* ─── Products Grid ────────────────────────────── */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={ChefHat}
          title={categories.length === 0 ? 'Créez votre première catégorie' : 'Aucun plat dans cette catégorie'}
          description={categories.length === 0
            ? 'Commencez par créer une catégorie pour organiser vos plats.'
            : 'Ajoutez votre premier plat dans cette catégorie.'
          }
          action={
            <Button
              icon={Plus}
              onClick={() => categories.length === 0
                ? setShowCategoryModal(true)
                : (setEditingProduct(null), setShowProductModal(true))
              }
            >
              {categories.length === 0 ? 'Créer une catégorie' : 'Ajouter un plat'}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {filteredProducts.map((product, i) => (
              <motion.div
                key={product._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
                whileHover={{ y: -6 }}
                className="bg-white rounded-2xl overflow-hidden border border-cream-200 shadow-card hover:shadow-hover transition-all duration-300 group"
              >
                {/* Image */}
                <div className="relative h-48 bg-gradient-to-br from-cream-100 to-cream-200 overflow-hidden">
                  {product.image ? (
                    <img src={product.image?.startsWith('/uploads')? `http://localhost:5000${product.image}`: product.image} alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ChefHat size={48} className="text-primary-200" />
                    </div>
                  )}

                  {/* Badge indisponible */}
                  {!product.isAvailable && (
                    <div className="absolute inset-0 bg-dark/60 backdrop-blur-sm flex items-center justify-center">
                      <span className="px-4 py-2 rounded-full bg-white/90 text-dark font-semibold text-sm">
                        Indisponible
                      </span>
                    </div>
                  )}

                  {/* Price badge */}
                  <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm shadow-md">
                    <span className="font-serif font-bold text-primary-700 text-sm">
                      {product.price.toFixed(2)} DT
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-serif font-bold text-lg text-dark mb-1 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2 min-h-[40px]">
                    {product.description || 'Aucune description'}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-cream-200">
                    <button
                      onClick={() => handleToggleAvailability(product)}
                      className={`
                        flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors
                        ${product.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }
                      `}
                    >
                      {product.isAvailable ? <Eye size={14} /> : <EyeOff size={14} />}
                      {product.isAvailable ? 'Dispo' : 'Indispo'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingProduct(product);
                        setShowProductModal(true);
                      }}
                      className="p-2 rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product)}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ─── Modals ───────────────────────────────────── */}
      <CategoryModal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        restaurantId={restaurant?._id}
        onSuccess={() => {
          setShowCategoryModal(false);
          loadAll();
        }}
      />

      <ProductModal
        isOpen={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          setEditingProduct(null);
        }}
        restaurantId={restaurant?._id}
        categories={categories}
        defaultCategoryId={selectedCategory}
        product={editingProduct}
        onSuccess={() => {
          setShowProductModal(false);
          setEditingProduct(null);
          loadAll();
        }}
      />
    </div>
  );
};

// ─── Category Modal ─────────────────────────────────
const CategoryModal = ({ isOpen, onClose, restaurantId, onSuccess }) => {
  const [name, setName] = useState('');
  const [order, setOrder] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await menuApi.createCategory(restaurantId, { name, order: Number(order) });
      setName('');
      setOrder(0);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nouvelle catégorie">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
        )}
        <Input
          label="Nom de la catégorie"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Pizzas, Boissons..."
          required
        />
        <Input
          label="Ordre d'affichage"
          type="number"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        />
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Annuler
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Créer
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Product Modal ──────────────────────────────────
const ProductModal = ({ isOpen, onClose, restaurantId, categories, defaultCategoryId, product, onSuccess }) => {
  const isEdit = !!product;
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    image: '',
    isAvailable: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        categoryId: product.categoryId?._id || '',
        image: product.image || '',
        isAvailable: product.isAvailable ?? true,
      });
    } else {
      setForm({
        name: '',
        description: '',
        price: '',
        categoryId: defaultCategoryId || (categories[0]?._id || ''),
        image: '',
        isAvailable: true,
      });
    }
  }, [product, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        image: form.image || null,
      };
      if (isEdit) {
        await menuApi.updateProduct(restaurantId, product._id, payload);
      } else {
        await menuApi.createProduct(restaurantId, payload);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Modifier le plat' : 'Nouveau plat'} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Nom du plat"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ex: Pizza Margherita"
            required
            className="col-span-2"
          />
          <Input
            label="Prix (DT)"
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-semibold text-dark mb-2">Catégorie</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
              className="input-premium"
            >
              <option value="">Sélectionner</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark mb-2">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            placeholder="Ingrédients, détails..."
            className="input-premium resize-none"
          />
        </div>

        <Input
          label="URL de l'image"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="https://..."
          hint="Collez l'URL d'une image (optionnel)"
        />

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
            className="w-4 h-4 rounded border-cream-300 text-primary-700 focus:ring-primary-500"
          />
          <span className="text-sm text-dark font-medium">Disponible à la vente</span>
        </label>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Annuler
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            {isEdit ? 'Enregistrer' : 'Créer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default Menu;