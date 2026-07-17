import { useEffect, useState } from 'react';
import { Star, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../services/endpoints.js';

export default function Reviews() {

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch reviews
  const fetchReviews = async () => {

    try {
const data = await adminApi.reviews();

      setReviews(data);

    } catch (err) {

      toast.error('Failed to load reviews');

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // Approve review
  const approveReview = async (id) => {

    try {

      await adminApi.approveReview(id);

      toast.success('Review approved');

      fetchReviews();

    } catch (err) {

      toast.error('Approval failed');
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        Loading reviews...
      </div>
    );
  }

  return (
    <div>

      <h1 className="text-2xl font-bold">
        Reviews Moderation
      </h1>

      <div className="mt-6 space-y-4">

        {reviews.length === 0 && (
          <div className="text-slate-500">
            No reviews found
          </div>
        )}

        {reviews.map((review) => (

          <div
            key={review.id}
            className="card p-5 border rounded-2xl"
          >

            {/* Header */}
            <div className="flex items-center justify-between">

              <div>

                <h2 className="font-semibold">
                  {review.user_name}
                </h2>

                <p className="text-sm text-slate-500">
                  Doctor: {review.doctor_name}
                </p>
              </div>

              <div className="flex items-center gap-1 text-yellow-500">
                <Star size={16} fill="currentColor" />
                {review.rating}
              </div>
            </div>

            {/* Review */}
            <p className="mt-3 text-slate-700">
              {review.comment}
            </p>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between">

              <span className="text-xs text-slate-400">
                {review.created_at}
              </span>

              {review.approved ? (

                <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                  <CheckCircle size={16}/>
                  Approved
                </span>

              ) : (

                <button
                  onClick={() =>
                    approveReview(review.id)
                  }
                  className="btn-primary"
                >
                  Approve
                </button>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}