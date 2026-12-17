'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import SafeImage from '@/components/safe-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';
import { FaChevronLeft, FaChevronRight, FaStar } from 'react-icons/fa';
import {
  IoCartOutline,
  IoCheckmarkCircleOutline,
  IoCloseOutline,
  IoExpandOutline,
  IoRefreshOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { ProductDetail, getRecommendedProductsForCustomer, trackProductActivity } from '../servers';
import { IoMdHeart, IoMdHeartEmpty } from 'react-icons/io';
import { useCartStore } from '@/store';
import { useToast } from '@/hooks';
import { syncOpenCartItem } from '@/features/customer/cart/servers';
import { addFavoriteProduct, removeFavoriteProduct } from '@/features/customer/userinfo/servers';
import {
  CommentForm,
  CommentList,
  createReply,
  createReview,
  deleteReview,
  updateReview,
  type UiReview,
} from '@/features/customer/review';
import { renderLongDescription, renderWithLabel } from '@/utils/products';
import ProductSection from './product-section';
import type { Product } from './product-card';


type Comment = UiReview;
type Reply = UiReview['replies'][number];

interface ProductDetailProps {
  product: ProductDetail;
  initialComments: Comment[];
  isLoggedIn: boolean;
  currentUserId?: string;
}

export default function ProductDetailPage({
  product,
  initialComments,
  isLoggedIn,
  currentUserId,
}: ProductDetailProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [replySubmittingId, setReplySubmittingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubmittingId, setEditSubmittingId] = useState<string | null>(null);
  const [replyEditingId, setReplyEditingId] = useState<string | null>(null);
  const [replyEditSubmittingId, setReplyEditSubmittingId] = useState<string | null>(null);
  const [isAddingFavorite, setIsAddingFavorite] = useState(false);
  const [isFavorited, setIsFavorited] = useState(
    Boolean(product.isFavorite ?? product.is_favorite)
  );
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const hasTrackedViewRef = useRef(false);
  const addItem = useCartStore((state) => state.addItem);
  const { showSuccess, showWarning } = useToast();

  // Get all images (combine main image with additional images)
  const allImages = product.images && product.images.length > 0 
    ? product.images 
    : [product.image];

  const specificationLabels: { [key: string]: string } = {
    productName: 'Tên sản phẩm',
    brand: 'Thương hiệu',
    weight: 'Khối lượng',
    type: 'Loại',
    purpose: 'Dành cho',
    origin: 'Xuất xứ',
  };

  const benefitLabels: { [key: string]: string } = {
    healthSupport: 'Hỗ trợ sức khỏe',
    nutritionNeeds: 'Nhu cầu dinh dưỡng',
    fatSupport: 'Hỗ trợ lông và da',
    packaging: 'Đóng gói',
  };

  useEffect(() => {
    if (hasTrackedViewRef.current || !product._id) {
      return;
    }

    hasTrackedViewRef.current = true;
    void trackProductActivity(currentUserId, product._id, 'view');
  }, [currentUserId, product._id]);

  useEffect(() => {
    if (!currentUserId) {
      // setRecommendedProducts([]);
      return;
    }

    let isActive = true;

    const loadRecommendations = async () => {
      const results = await getRecommendedProductsForCustomer(currentUserId, 12, 20);
      if (isActive) {
        setRecommendedProducts(results || []);
      }
    };

    void loadRecommendations();

    return () => {
      isActive = false;
    };
  }, [currentUserId]);

  const formattedPrice = product.price.toLocaleString('vi-VN') + '₫';
  const hasOriginalPrice =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price;
  const formattedOriginalPrice = hasOriginalPrice
    ? product.originalPrice!.toLocaleString('vi-VN') + '₫'
    : '';
  const savings = hasOriginalPrice ? product.originalPrice! - product.price : 0;
  const formattedSavings = savings > 0 ? savings.toLocaleString('vi-VN') : '';
  const isOutOfStock = (product.stock ?? 1) <= 0;

  const ratingSummary = useMemo(() => {
    const rated = comments.filter((c) => typeof c.rating === 'number' && c.rating > 0);
    const total = rated.length;
    const avg =
      total > 0
        ? rated.reduce((sum, item) => sum + item.rating, 0) / total
        : 0;
    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = rated.filter((c) => Math.round(c.rating) === star).length;
      return {
        star,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
    return { total, avg, breakdown };
  }, [comments]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') {
        setCurrentImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight') {
        setCurrentImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, allImages.length]);

  const featuredText = String(product.specifications?.featured ?? '');
  const featuredLines = featuredText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const usageText = String(product.usage ?? '');
  const usageLines = usageText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const usageIsNumbered = usageLines.some((l) => /^\d+[\.)]/.test(l));
  const usageIsBulleted = usageLines.some((l) => /^[-•\u2022]/.test(l));
  const ingredientsText = String(product.ingredients ?? '');
  const ingredientsLines = ingredientsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const ingredientsIsNumbered = ingredientsLines.some((l) => /^\d+[\.)]/.test(l));
  const ingredientsIsBulleted = ingredientsLines.some((l) => /^[-•\u2022]/.test(l));

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 1;
    if (value > 0 && value <= (product.stock || 999)) {
      setQuantity(value);
    }
  };

  const incrementQuantity = () => {
    if (quantity < (product.stock || 999)) {
      setQuantity(quantity + 1);
    }
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  const handleSelectImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const handleAddComment = async (rating: number, content: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để bình luận');
      return;
    }

    if (!content.trim()) {
      showWarning('Vui lòng nhập nội dung bình luận');
      return;
    }

    setIsSubmittingReview(true);

    const result = await createReview({
      productId: product._id,
      rating,
      comment: content.trim(),
    });

    if (result.success) {
      const newComment: Comment =
        result.data || {
          id: Date.now().toString(),
          customerId: currentUserId,
          author: 'Bạn',
          rating,
          content: content.trim(),
          date: new Date().toLocaleDateString('vi-VN'),
          replies: [],
        };

      setComments((prev) => [newComment, ...prev]);
      showSuccess('Bình luận đã được gửi');
    } else {
      showWarning(result.message || 'Không gửi được bình luận');
    }

    setIsSubmittingReview(false);
  };

  const handleReplyToggle = (commentId: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để trả lời');
      return;
    }

    setReplyingTo(replyingTo === commentId ? null : commentId);
    setEditingId(null);
    setReplyEditingId(null);
  };

  const handleAddReply = async (commentId: string, content: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để trả lời');
      return;
    }

    if (!content.trim()) {
      showWarning('Vui lòng nhập nội dung trả lời');
      return;
    }

    setReplySubmittingId(commentId);

    const result = await createReply(commentId, {
      comment: content.trim(),
      productId: product._id,
      parentId: commentId,
      level: 1,
      rating: 0,
    });

    if (result.success) {
      const newReply: Reply =
        result.data || {
          id: Date.now().toString(),
          author: 'Bạn',
          content: content.trim(),
          date: new Date().toLocaleDateString('vi-VN'),
        };

      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId
            ? {
                ...comment,
                replies: [...comment.replies, newReply],
              }
            : comment
        )
      );

      setReplyingTo(null);
      showSuccess('Trả lời đã được gửi');
    } else {
      showWarning(result.message || 'Không gửi được trả lời');
    }

    setReplySubmittingId(null);
  };

  const handleReplyEditToggle = (replyId: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để chỉnh sửa trả lời');
      return;
    }

    setReplyEditingId(replyEditingId === replyId ? null : replyId);
    setReplyingTo(null);
    setEditingId(null);
  };

  const handleReplyEditSubmit = async (replyId: string, content: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để chỉnh sửa trả lời');
      return;
    }

    if (!content.trim()) {
      showWarning('Vui lòng nhập nội dung trả lời');
      return;
    }

    setReplyEditSubmittingId(replyId);

    const result = await updateReview(replyId, {
      comment: content.trim(),
    });

    if (result.success) {
      const updated = result.data;
      setComments((prev) =>
        prev.map((comment) => ({
          ...comment,
          replies: comment.replies.map((reply) =>
            reply.id === replyId
              ? {
                  ...reply,
                  content: updated?.content ?? content.trim(),
                  date: updated?.date ?? reply.date,
                }
              : reply
          ),
        }))
      );
      setReplyEditingId(null);
      showSuccess('Trả lời đã được cập nhật');
    } else {
      showWarning(result.message || 'Không cập nhật được trả lời');
    }

    setReplyEditSubmittingId(null);
  };

  const handleReplyDelete = async (replyId: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để xóa trả lời');
      return;
    }

    const shouldDelete = window.confirm('Bạn có chắc chắn muốn xóa trả lời này?');
    if (!shouldDelete) {
      return;
    }

    const result = await deleteReview(replyId, currentUserId);

    if (result.success) {
      setComments((prev) =>
        prev.map((comment) => ({
          ...comment,
          replies: comment.replies.filter((reply) => reply.id !== replyId),
        }))
      );
      setReplyEditingId(null);
      showSuccess('Đã xóa trả lời');
    } else {
      showWarning(result.message || 'Không xóa được trả lời');
    }
  };

  const handleEditToggle = (commentId: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để chỉnh sửa bình luận');
      return;
    }

    setEditingId(editingId === commentId ? null : commentId);
    setReplyingTo(null);
  };

  const handleEditSubmit = async (commentId: string, rating: number, content: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để chỉnh sửa bình luận');
      return;
    }

    if (!content.trim()) {
      showWarning('Vui lòng nhập nội dung bình luận');
      return;
    }

    setEditSubmittingId(commentId);

    const result = await updateReview(commentId, {
      rating,
      comment: content.trim(),
    });

    if (result.success) {
      const updated = result.data;
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId
            ? {
                ...comment,
                rating: updated?.rating ?? rating,
                content: updated?.content ?? content.trim(),
                date: updated?.date ?? comment.date,
              }
            : comment
        )
      );
      setEditingId(null);
      showSuccess('Bình luận đã được cập nhật');
    } else {
      showWarning(result.message || 'Không cập nhật được bình luận');
    }

    setEditSubmittingId(null);
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để xóa bình luận');
      return;
    }

    const shouldDelete = window.confirm('Bạn có chắc chắn muốn xóa bình luận này?');
    if (!shouldDelete) {
      return;
    }

    const result = await deleteReview(commentId, currentUserId);

    if (result.success) {
      setComments((prev) => prev.filter((comment) => comment.id !== commentId));
      setEditingId(null);
      showSuccess('Đã xóa bình luận');
    } else {
      showWarning(result.message || 'Không xóa được bình luận');
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = async () => {
    if ((product.stock ?? 1) <= 0) {
      showWarning('Sản phẩm hiện đang hết hàng');
      return;
    }

    addItem({
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      slug: product.slug,
      quantity,
    });

    showSuccess(`Đã thêm ${quantity} sản phẩm vào giỏ hàng`);

    const result = await syncOpenCartItem({
      productId: product._id,
      quantity,
      name: product.name,
      price: product.price,
      image: product.image,
      slug: product.slug,
    });

    if (!result.success) {
      showWarning('Chưa đồng bộ được giỏ hàng lên hệ thống');
    }
  };

  const handleToggleFavorite = async () => {
    if (!isLoggedIn) {
      showWarning('Vui lòng đăng nhập để thêm vào yêu thích');
      return;
    }

    if (isAddingFavorite) {
      return;
    }

    setIsAddingFavorite(true);

    if (isFavorited) {
      const result = await removeFavoriteProduct(product._id);
      if (result.success) {
        setIsFavorited(false);
        showSuccess('Đã bỏ sản phẩm khỏi danh sách yêu thích');
      } else {
        showWarning(result.message || 'Không thể bỏ sản phẩm yêu thích');
      }
    } else {
      const result = await addFavoriteProduct(product._id);
      if (result.success) {
        setIsFavorited(true);
        showSuccess('Đã thêm sản phẩm vào danh sách yêu thích');
      } else {
        showWarning(result.message || 'Không thể thêm vào danh sách yêu thích');
      }
    }

    setIsAddingFavorite(false);
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) {
      showWarning('Sản phẩm hiện đang hết hàng');
      return;
    }

    await handleAddToCart();
    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-10">
      {/* Breadcrumb */}
      <div className="border-b border-neutral-8 bg-white">
        <div className="container mx-auto px-4 py-3.5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-neutral-4 sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-primary-1">
              Trang chủ
            </Link>
            <span className="text-neutral-6">/</span>
            <Link href="/category" className="transition-colors hover:text-primary-1">
              Sản phẩm
            </Link>
            <span className="text-neutral-6">/</span>
            <span className="line-clamp-1 font-medium text-neutral-1">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Details */}
      <div className="container mx-auto px-4 py-6 sm:py-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Sticky Image Gallery */}
          <div className="flex flex-col gap-3.5 lg:sticky lg:top-36 lg:col-span-6">
            <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-neutral-7 bg-neutral-9">
              <SafeImage
                src={allImages[currentImageIndex]}
                alt={product.name}
                fill
                className="cursor-zoom-in object-contain p-5 transition-transform duration-300 group-hover:scale-[1.02]"
                priority
                onClick={() => setLightboxOpen(true)}
              />

              {product.discount && product.discount > 0 ? (
                <span className="price-nums absolute left-4 top-4 rounded-full bg-primary-1 px-3 py-1 text-xs font-bold text-white shadow-xs">
                  -{product.discount}%
                </span>
              ) : null}

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Phóng to ảnh"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-7 bg-white/90 text-neutral-2 shadow-xs backdrop-blur-xs transition hover:border-neutral-4 hover:bg-white"
              >
                <IoExpandOutline size={16} />
              </button>

              {allImages.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Ảnh trước"
                    className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-1 shadow-sm transition-all hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <FaChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Ảnh tiếp theo"
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-1 shadow-sm transition-all hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <FaChevronRight size={14} />
                  </button>
                  <span className="price-nums absolute bottom-3 right-3 rounded-full bg-neutral-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                    {currentImageIndex + 1} / {allImages.length}
                  </span>
                </>
              ) : null}
            </div>

            {allImages.length > 1 ? (
              <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectImage(idx)}
                    aria-label={`Xem ảnh ${idx + 1}`}
                    className={`relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border bg-neutral-9 transition-all sm:h-20 sm:w-20 ${
                      currentImageIndex === idx
                        ? 'border-primary-1 ring-2 ring-primary-1/20'
                        : 'border-neutral-7 hover:border-neutral-5'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      fill
                      className="object-contain p-1.5"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right Column: Conversion Buy Box */}
          <div className="flex flex-col gap-5 lg:col-span-6">
            {/* Brand + Title + Rating + Stock */}
            <div className="space-y-3">
              {product.specifications?.brand ? (
                <span className="inline-flex items-center rounded-full bg-neutral-9 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-neutral-3 ring-1 ring-neutral-7">
                  {product.specifications.brand}
                </span>
              ) : null}

              <h1 className="text-2xl font-bold leading-snug tracking-tight text-neutral-black sm:text-3xl">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        size={14}
                        className={
                          i < Math.round(ratingSummary.avg)
                            ? 'text-amber-400'
                            : 'text-neutral-7'
                        }
                      />
                    ))}
                  </div>
                  {ratingSummary.total > 0 ? (
                    <span className="price-nums font-semibold text-neutral-1">
                      {ratingSummary.avg.toFixed(1)}
                    </span>
                  ) : null}
                  <span className="text-neutral-4">
                    ({comments.length || product.review || 0} đánh giá)
                  </span>
                </div>

                {product.stock !== undefined ? (
                  <>
                    <span className="text-neutral-7">|</span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        !isOutOfStock
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-primary-1'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          !isOutOfStock ? 'bg-emerald-500' : 'bg-primary-1'
                        }`}
                      />
                      {!isOutOfStock ? `Còn ${product.stock} sản phẩm` : 'Tạm hết hàng'}
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            {/* Price Card */}
            <div className="rounded-2xl border border-neutral-8 bg-neutral-9/80 p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="price-nums text-3xl font-bold text-primary-1 sm:text-4xl">
                  {formattedPrice}
                </span>
                {formattedOriginalPrice ? (
                  <span className="price-nums text-base text-neutral-5 line-through">
                    {formattedOriginalPrice}
                  </span>
                ) : null}
                {product.discount && product.discount > 0 ? (
                  <span className="price-nums rounded-full bg-primary-6 px-2.5 py-0.5 text-xs font-bold text-primary-1">
                    Giảm {product.discount}%
                  </span>
                ) : null}
              </div>
              {formattedSavings ? (
                <p className="price-nums mt-1.5 text-xs font-medium text-neutral-3 sm:text-sm">
                  Tiết kiệm ngay <strong className="text-primary-1">{formattedSavings}₫</strong>
                </p>
              ) : null}
            </div>

            {/* Key Quick Meta */}
            {(product.specifications?.origin ||
              product.specifications?.weight ||
              product.specifications?.purpose ||
              product.shipping) ? (
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-neutral-8 p-4 text-sm">
                {product.specifications?.origin ? (
                  <div>
                    <p className="text-xs text-neutral-4">Xuất xứ</p>
                    <p className="mt-0.5 font-medium text-neutral-1">
                      {product.specifications.origin}
                    </p>
                  </div>
                ) : null}
                {product.specifications?.weight ? (
                  <div>
                    <p className="text-xs text-neutral-4">Khối lượng</p>
                    <p className="mt-0.5 font-medium text-neutral-1">
                      {product.specifications.weight}
                    </p>
                  </div>
                ) : null}
                {product.specifications?.purpose ? (
                  <div>
                    <p className="text-xs text-neutral-4">Dành cho</p>
                    <p className="mt-0.5 font-medium text-neutral-1">
                      {product.specifications.purpose}
                    </p>
                  </div>
                ) : null}
                {product.shipping ? (
                  <div>
                    <p className="text-xs text-neutral-4">Vận chuyển</p>
                    <p className="mt-0.5 font-medium text-neutral-1">{product.shipping}</p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Quantity & CTA Group */}
            <div className="space-y-3.5 pt-1">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-neutral-3">Số lượng</span>
                <div className="inline-flex items-center overflow-hidden rounded-xl border border-neutral-7 bg-white">
                  <button
                    type="button"
                    onClick={decrementQuantity}
                    aria-label="Giảm số lượng"
                    className="flex h-10 w-10 items-center justify-center text-lg text-neutral-3 transition-colors hover:bg-neutral-9 hover:text-neutral-black"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock || 999}
                    value={quantity}
                    onChange={handleQuantityChange}
                    aria-label="Số lượng mua"
                    className="price-nums h-10 w-14 border-x border-neutral-8 text-center text-sm font-semibold text-neutral-1 outline-none"
                  />
                  <button
                    type="button"
                    onClick={incrementQuantity}
                    aria-label="Tăng số lượng"
                    className="flex h-10 w-10 items-center justify-center text-lg text-neutral-3 transition-colors hover:bg-neutral-9 hover:text-neutral-black"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary-1 bg-primary-6 py-3.5 text-sm font-semibold text-primary-1 transition-colors hover:bg-primary-5/70 disabled:cursor-not-allowed disabled:border-neutral-7 disabled:bg-neutral-8 disabled:text-neutral-5"
                >
                  <IoCartOutline size={20} />
                  <span>Thêm vào giỏ</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="flex flex-1 items-center justify-center rounded-xl bg-primary-1 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2 disabled:cursor-not-allowed disabled:bg-neutral-6"
                >
                  Mua ngay
                </button>

                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  disabled={isAddingFavorite}
                  aria-label={isFavorited ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isFavorited
                      ? 'border-primary-1 bg-primary-6 text-primary-1'
                      : 'border-neutral-7 bg-white text-neutral-3 hover:border-primary-1 hover:text-primary-1'
                  }`}
                >
                  {isFavorited ? <IoMdHeart size={20} /> : <IoMdHeartEmpty size={20} />}
                </button>
              </div>
            </div>

            {/* Trust Micro-Strip */}
            <div className="grid grid-cols-1 gap-2.5 border-t border-neutral-8 pt-4 text-xs text-neutral-3 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <IoShieldCheckmarkOutline size={18} className="shrink-0 text-primary-1" />
                <span>Chính hãng 100%</span>
              </div>
              <div className="flex items-center gap-2">
                <IoCheckmarkCircleOutline size={18} className="shrink-0 text-primary-1" />
                <span>Giao nhanh nội thành</span>
              </div>
              <div className="flex items-center gap-2">
                <IoRefreshOutline size={18} className="shrink-0 text-primary-1" />
                <span>Đổi trả trong 7 ngày</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Detail Tabs */}
        <div className="mt-12 border-t border-neutral-7 pt-2">
          <TabGroup>
            <TabList className="no-scrollbar flex gap-6 overflow-x-auto border-b border-neutral-7 sm:gap-8">
              <Tab
                className={({ selected }) =>
                  `shrink-0 border-b-2 py-4 text-sm font-semibold transition-colors outline-none ${
                    selected
                      ? 'border-neutral-black text-neutral-black'
                      : 'border-transparent text-neutral-4 hover:text-neutral-1'
                  }`
                }
              >
                Thông tin sản phẩm
              </Tab>
              <Tab
                className={({ selected }) =>
                  `shrink-0 border-b-2 py-4 text-sm font-semibold transition-colors outline-none ${
                    selected
                      ? 'border-neutral-black text-neutral-black'
                      : 'border-transparent text-neutral-4 hover:text-neutral-1'
                  }`
                }
              >
                Thành phần & Hướng dẫn
              </Tab>
              <Tab
                className={({ selected }) =>
                  `shrink-0 border-b-2 py-4 text-sm font-semibold transition-colors outline-none ${
                    selected
                      ? 'border-neutral-black text-neutral-black'
                      : 'border-transparent text-neutral-4 hover:text-neutral-1'
                  }`
                }
              >
                Đánh giá ({comments.length})
              </Tab>
            </TabList>

            <TabPanels className="py-8">
              {/* Tab 1: Description & Specs */}
              <TabPanel className="max-w-4xl space-y-8">
                {product.longDescription ? (
                  <div>
                    <h3 className="mb-3 text-lg font-bold text-neutral-black">
                      Mô tả sản phẩm
                    </h3>
                    {product.description ? (
                      <p className="mb-3 text-base font-medium text-neutral-1">
                        {product.description}
                      </p>
                    ) : null}
                    <div className="space-y-4 leading-relaxed text-neutral-2">
                      {renderLongDescription(product.longDescription)}
                    </div>
                  </div>
                ) : null}

                {product.specifications ? (
                  <div>
                    <h3 className="mb-3 text-lg font-bold text-neutral-black">
                      Thông số chi tiết
                    </h3>
                    <div className="overflow-hidden rounded-2xl border border-neutral-7">
                      <dl className="divide-y divide-neutral-8 text-sm">
                        {Object.entries(product.specifications)
                          .filter(([key, value]) => key !== 'featured' && Boolean(value))
                          .map(([key, value], idx) => (
                            <div
                              key={key}
                              className={`grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[200px_1fr] sm:gap-6 ${
                                idx % 2 === 0 ? 'bg-neutral-9/60' : 'bg-white'
                              }`}
                            >
                              <dt className="font-medium text-neutral-4">
                                {specificationLabels[key] || key}
                              </dt>
                              <dd className="font-medium text-neutral-1">
                                {String(value)}
                              </dd>
                            </div>
                          ))}
                      </dl>
                    </div>
                  </div>
                ) : null}

                {product.specifications?.featured ? (
                  <div>
                    <h3 className="mb-3 text-lg font-bold text-neutral-black">
                      Điểm nổi bật
                    </h3>
                    {featuredLines.length > 1 || featuredLines.some((l) => l.startsWith('-')) ? (
                      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {featuredLines.map((line, idx) => {
                          const text = line.replace(/^[-•\s]+/, '').trim();
                          return <li key={idx}>{text}</li>;
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {featuredText}
                      </p>
                    )}
                  </div>
                ) : null}

                {product.benefits ? (
                  <div>
                    <h3 className="mb-3 text-lg font-bold text-neutral-black">Lợi ích</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {Object.entries(product.benefits)
                        .filter(([, value]) => Boolean(value))
                        .map(([key, value]) => (
                          <div
                            key={key}
                            className="rounded-xl border border-neutral-8 bg-neutral-9/50 p-4"
                          >
                            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-4">
                              {benefitLabels[key] || key}
                            </p>
                            <p className="mt-1 text-sm text-neutral-1">{value}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : null}
              </TabPanel>

              {/* Tab 2: Ingredients & Usage */}
              <TabPanel className="max-w-4xl space-y-8">
                {product.ingredients ? (
                  <div>
                    <h3 className="mb-3 text-lg font-bold text-neutral-black">Thành phần</h3>
                    {ingredientsIsNumbered ? (
                      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {ingredientsLines.map((line, idx) => {
                          const text = line.replace(/^\d+[\.)]\s*/, '').trim();
                          return <li key={idx}>{renderWithLabel(text)}</li>;
                        })}
                      </ol>
                    ) : ingredientsIsBulleted ? (
                      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {ingredientsLines.map((line, idx) => {
                          const text = line.replace(/^[-•\s]+/, '').trim();
                          return <li key={idx}>{renderWithLabel(text)}</li>;
                        })}
                      </ul>
                    ) : (
                      <div className="space-y-4 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {ingredientsText.split(/\n{2,}/).map((para, idx) => (
                          <p key={idx} className="whitespace-pre-line">
                            {renderWithLabel(para.trim())}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}

                <div>
                  <h3 className="mb-3 text-lg font-bold text-neutral-black">
                    Hướng dẫn sử dụng
                  </h3>
                  {product.usage ? (
                    usageIsNumbered ? (
                      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {usageLines.map((line, idx) => {
                          const text = line.replace(/^\d+[\.)]\s*/, '').trim();
                          return <li key={idx}>{renderWithLabel(text)}</li>;
                        })}
                      </ol>
                    ) : usageIsBulleted ? (
                      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {usageLines.map((line, idx) => {
                          const text = line.replace(/^[-•\s]+/, '').trim();
                          return <li key={idx}>{renderWithLabel(text)}</li>;
                        })}
                      </ul>
                    ) : (
                      <div className="space-y-4 text-sm leading-relaxed text-neutral-2 sm:text-base">
                        {usageText.split(/\n{2,}/).map((para, idx) => (
                          <p key={idx}>{renderWithLabel(para.trim())}</p>
                        ))}
                      </div>
                    )
                  ) : (
                    <p className="text-sm text-neutral-4">
                      Chưa có hướng dẫn sử dụng cho sản phẩm này.
                    </p>
                  )}
                </div>
              </TabPanel>

              {/* Tab 3: Reviews */}
              <TabPanel className="max-w-4xl">
                <div className="space-y-8">
                  {/* Rating Summary Card */}
                  {ratingSummary.total > 0 ? (
                    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-neutral-7 bg-neutral-9/60 p-5 sm:grid-cols-[180px_1fr] sm:items-center">
                      <div className="text-center sm:border-r sm:border-neutral-7 sm:pr-6">
                        <p className="price-nums text-4xl font-bold text-neutral-black">
                          {ratingSummary.avg.toFixed(1)}
                        </p>
                        <div className="mt-1.5 flex items-center justify-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <FaStar
                              key={i}
                              size={14}
                              className={
                                i < Math.round(ratingSummary.avg)
                                  ? 'text-amber-400'
                                  : 'text-neutral-7'
                              }
                            />
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-neutral-4">
                          {ratingSummary.total} đánh giá
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        {ratingSummary.breakdown.map((row) => (
                          <div key={row.star} className="flex items-center gap-3 text-xs">
                            <span className="price-nums w-10 shrink-0 font-medium text-neutral-3">
                              {row.star} sao
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-8">
                              <div
                                className="h-full rounded-full bg-amber-400 transition-all"
                                style={{ width: `${row.percent}%` }}
                              />
                            </div>
                            <span className="price-nums w-8 shrink-0 text-right text-neutral-4">
                              {row.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <CommentForm
                    onSubmit={handleAddComment}
                    isLoading={isSubmittingReview}
                    isLoggedIn={isLoggedIn}
                  />

                  <div>
                    <h3 className="mb-4 text-base font-bold text-neutral-black">
                      Bình luận từ khách hàng ({comments.length})
                    </h3>
                    <CommentList
                      comments={comments}
                      replyingTo={replyingTo}
                      replySubmittingId={replySubmittingId}
                      editingId={editingId}
                      editSubmittingId={editSubmittingId}
                      replyEditingId={replyEditingId}
                      replyEditSubmittingId={replyEditSubmittingId}
                      isLoggedIn={isLoggedIn}
                      currentUserId={currentUserId}
                      onReplyToggle={handleReplyToggle}
                      onReplySubmit={handleAddReply}
                      onEditToggle={handleEditToggle}
                      onEditSubmit={handleEditSubmit}
                      onDelete={handleDeleteComment}
                      onReplyEditToggle={handleReplyEditToggle}
                      onReplyEditSubmit={handleReplyEditSubmit}
                      onReplyDelete={handleReplyDelete}
                    />
                  </div>
                </div>
              </TabPanel>
            </TabPanels>
          </TabGroup>
        </div>

        {/* Recommendations */}
        {recommendedProducts.length > 0 ? (
          <div className="mt-8">
            <ProductSection
              title="Gợi ý dành riêng cho bạn"
              products={recommendedProducts}
              viewAllHref="/category"
            />
          </div>
        ) : null}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-7 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="price-nums text-base font-bold text-primary-1">{formattedPrice}</p>
            {formattedOriginalPrice ? (
              <p className="price-nums text-[11px] text-neutral-5 line-through">
                {formattedOriginalPrice}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-primary-1 bg-primary-6 px-3 text-xs font-semibold text-primary-1 disabled:border-neutral-7 disabled:bg-neutral-8 disabled:text-neutral-5"
          >
            <IoCartOutline size={17} />
            <span>Thêm giỏ</span>
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            className="flex h-11 flex-1 items-center justify-center rounded-xl bg-primary-1 px-3 text-xs font-semibold text-white disabled:bg-neutral-6"
          >
            Mua ngay
          </button>
        </div>
      </div>

      {/* Lightbox Image Modal */}
      {lightboxOpen ? (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-neutral-black/85 p-4 backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <IoCloseOutline size={24} />
          </button>

          <div className="relative h-[78vh] w-full max-w-4xl">
            <SafeImage
              src={allImages[currentImageIndex]}
              alt={product.name}
              fill
              className="object-contain"
            />
          </div>

          {allImages.length > 1 ? (
            <>
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Ảnh trước"
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <FaChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Ảnh tiếp theo"
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <FaChevronRight size={16} />
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
