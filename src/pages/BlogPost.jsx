import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ThumbsUp, ThumbsDown } from 'lucide-react';
import { blogPosts } from '../data/blogPosts';

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState(null);

  const post = blogPosts.find((p) => p.id === slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-4">
            Post Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            Sorry, we couldn't find the article you're looking for.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[#F59E0B] font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const handleFeedback = (isHelpful) => {
    setFeedback(isHelpful);
  };

  const renderContent = (content) => {
    const lines = content.split('\n\n');
    return lines.map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <h2
            key={index}
            className="text-2xl font-bold text-[#0F172A] mt-8 mb-4"
          >
            {line.replace('## ', '')}
          </h2>
        );
      }
      return (
        <p key={index} className="text-gray-700 leading-relaxed mb-6">
          {line}
        </p>
      );
    });
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Post Header */}
      <motion.article
        className="bg-white py-12 px-4"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto">
          {/* Category Pill */}
          <span
            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4 ${post.categoryColor}`}
          >
            {post.category}
          </span>

          {/* Title */}
          <h1 className="text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            {post.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6">
            <span>{post.author}</span>
            <span>•</span>
            <span>{post.date}</span>
            <span>•</span>
            <span>{post.readTime}</span>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200 mb-8"></div>
        </div>
      </motion.article>

      {/* Article Content */}
      <motion.section
        className="pb-12 px-4"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto">
          <div className="prose prose-lg max-w-none">
            {renderContent(post.content)}
          </div>
        </div>
      </motion.section>

      {/* CTA Banner */}
      <motion.section
        className="bg-[#0F172A] py-12 px-4 mb-12"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            Not sure which card is right for you?
          </h2>
          <p className="text-gray-300 mb-6 text-lg">
            Take our 2-minute quiz and get your personalized top matches
          </p>
          <button
            onClick={() => navigate('/quiz')}
            className="bg-[#F59E0B] text-[#0F172A] px-8 py-3 rounded-lg font-semibold text-lg hover:bg-[#D97706] transition-colors"
          >
            Find My Card
          </button>
        </div>
      </motion.section>

      {/* Article Footer */}
      <motion.footer
        className="pb-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto">
          {/* Feedback Section */}
          <div className="bg-white rounded-lg p-6 mb-8 text-center">
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">
              Was this article helpful?
            </h3>

            {feedback === null ? (
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => handleFeedback(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-[#10B981] text-white rounded-lg hover:bg-[#059669] transition-colors"
                >
                  <ThumbsUp className="w-5 h-5" />
                  Yes
                </button>
                <button
                  onClick={() => handleFeedback(false)}
                  className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <ThumbsDown className="w-5 h-5" />
                  No
                </button>
              </div>
            ) : (
              <p className="text-gray-600">
                {feedback
                  ? `Thank you for your feedback! We're glad this article was helpful.`
                  : `Thank you for your feedback. We'll work to improve this article.`}
              </p>
            )}
          </div>

          {/* Back to Blog Link */}
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[#0F172A] font-semibold hover:text-[#F59E0B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>
        </div>
      </motion.footer>
    </div>
  );
}
