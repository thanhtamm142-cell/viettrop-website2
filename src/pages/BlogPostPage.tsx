import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  ChevronRight,
  Share2,
  ArrowRight,
  Package,
  ExternalLink,
  Check,
} from 'lucide-react';
import { BLOG_POSTS } from '../data/blogs';
import { PRODUCTS } from '../data/products';
import { applyPageMetadata, restoreDefaultMetadata } from '../utils/seo';

const MARKDOWN_LINK_PATTERN = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
const LINK_PARTS_PATTERN = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/;

function renderParagraphWithLinks(text: string): React.ReactNode {
  const segments = text.split(MARKDOWN_LINK_PATTERN);

  return segments.map((segment, index) => {
    const match = segment.match(LINK_PARTS_PATTERN);
    if (!match) {
      return <React.Fragment key={index}>{segment}</React.Fragment>;
    }

    const [, label, url] = match;
    return (
      <a
        key={index}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#176B45] underline decoration-[#176B45]/60 underline-offset-3 font-semibold hover:text-[#125537] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45] rounded-xs inline-flex items-baseline gap-1"
      >
        <span>{label}</span>
        <ExternalLink className="w-3.5 h-3.5 inline shrink-0 self-center" aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  });
}

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [copiedLink, setCopiedLink] = useState(false);

  const post = BLOG_POSTS.find((p) => p.slug === slug);

  useEffect(() => {
    if (post) {
      const pageTitle = post.seoTitle || post.title;
      const pageDescription = post.metaDescription || post.summary;

      applyPageMetadata({
        title: pageTitle,
        description: pageDescription,
        ogType: 'article',
        ogTitle: pageTitle,
        ogDescription: pageDescription,
        twitterTitle: pageTitle,
        twitterDescription: pageDescription,
      });
    } else {
      restoreDefaultMetadata();
    }

    return () => {
      restoreDefaultMetadata();
    };
  }, [post]);

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#26352D]">Article Not Found</h1>
        <p className="text-xs text-[#26352D]/70">The article you are looking for does not exist.</p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#176B45] text-white text-xs font-bold rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Return to Journal
        </Link>
      </div>
    );
  }

  const relatedProducts = PRODUCTS.filter((p) => post.relatedProductIds.includes(p.id));
  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url: window.location.href });
        return;
      } catch {
        // User cancelled or share unavailable; fall back to clipboard copy
      }
    }

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      } catch {
        // Ignore clipboard errors in restricted environments
      }
    }
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#26352D]/70">
        <Link to="/" className="hover:text-[#176B45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45] rounded">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" aria-hidden="true" />
        <Link to="/blog" className="hover:text-[#176B45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45] rounded">
          Journal
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" aria-hidden="true" />
        <span className="text-[#176B45] font-semibold truncate">{post.title}</span>
      </nav>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#176B45]">
          <span>{post.category}</span>
          <span aria-hidden="true">·</span>
          <span>VietTrop Journal</span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#26352D] tracking-tight leading-[1.15]">
          {post.title}
        </h1>

        <p className="text-base sm:text-lg text-[#26352D]/80 leading-relaxed font-serif italic">
          {post.subtitle}
        </p>

        {/* Clean metadata without pill boxes */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#26352D]/10 text-xs text-[#26352D]/75">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              By <strong>{post.author}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#176B45]" aria-hidden="true" />
              {post.date}
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#176B45]" aria-hidden="true" />
              {post.readTime}
            </span>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs text-[#176B45] hover:text-[#125537] font-semibold px-2.5 py-1.5 rounded-lg hover:bg-[#F6EEDC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share Article</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Featured Image */}
      <div className="aspect-16/9 rounded-3xl overflow-hidden bg-[#F6EEDC] shadow-md border border-[#26352D]/10">
        <img
          src={post.image}
          alt={post.imageAlt || post.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Article Body Content */}
      <div className="prose prose-stone max-w-none space-y-5 text-[#26352D]/90 text-base sm:text-lg leading-relaxed font-normal">
        {post.content.map((paragraph, idx) => {
          if (paragraph.startsWith('## ')) {
            return (
              <h2
                key={idx}
                className="font-display font-bold text-2xl sm:text-3xl text-[#26352D] pt-5 pb-1 tracking-tight"
              >
                {paragraph.replace('## ', '')}
              </h2>
            );
          }
          return (
            <p key={idx} className="leading-relaxed">
              {renderParagraphWithLinks(paragraph)}
            </p>
          );
        })}
      </div>

      {/* Internal Product Callout Box & Closing Shop CTA */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="related-products-heading"
          className="bg-[#FFF9EC] p-6 sm:p-8 rounded-3xl border border-[#26352D]/10 space-y-5 my-8 shadow-xs"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#176B45]">
            <Package className="w-4 h-4" aria-hidden="true" />
            <span>Mentioned in this Article</span>
          </div>
          <h2
            id="related-products-heading"
            className="font-display font-bold text-xl sm:text-2xl text-[#26352D]"
          >
            Explore the Authentic Vietnamese Range
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {relatedProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white p-3.5 rounded-2xl border border-[#26352D]/10 flex flex-col justify-between"
              >
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={p.image}
                    alt={`${p.name} (${p.weight}) product pouch`}
                    className="w-12 h-12 object-cover rounded-lg bg-[#F6EEDC] shrink-0"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs text-[#26352D] line-clamp-1">{p.name}</h3>
                    <span className="text-xs text-[#176B45] font-semibold tabular-nums">
                      ${p.price.toFixed(2)} AUD
                    </span>
                  </div>
                </div>
                <Link
                  to={`/product/${p.id}`}
                  className="w-full py-2 bg-[#176B45] hover:bg-[#125537] text-white text-xs font-bold rounded-lg text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#26352D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#26352D]/80">
              Ready to browse mango, jackfruit, banana and our starter pack?
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F5B841] hover:bg-[#e5a832] text-[#26352D] text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
            >
              <span>Explore VietTrop&apos;s Tropical Fruit Collection</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Related Articles Footer */}
      <section aria-labelledby="more-articles-heading" className="pt-10 border-t border-[#26352D]/10 space-y-6">
        <h2 id="more-articles-heading" className="font-display font-bold text-2xl text-[#26352D]">
          More from the VietTrop Journal
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {otherPosts.map((other) => (
            <Link
              key={other.slug}
              to={`/blog/${other.slug}`}
              className="group bg-white p-5 rounded-2xl border border-[#26352D]/10 hover:shadow-md transition-all flex gap-4 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]"
            >
              <img
                src={other.image}
                alt={other.imageAlt || other.title}
                className="w-20 h-20 object-cover rounded-xl bg-[#F6EEDC] shrink-0"
                referrerPolicy="no-referrer"
                loading="lazy"
              />
              <div className="space-y-1">
                <span className="text-[11px] uppercase font-bold text-[#176B45]">{other.category}</span>
                <h3 className="font-bold text-sm text-[#26352D] group-hover:text-[#176B45] line-clamp-2">
                  {other.title}
                </h3>
                <span className="text-xs text-[#26352D]/70 flex items-center gap-1 mt-1 font-medium">
                  Read article{' '}
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
};
