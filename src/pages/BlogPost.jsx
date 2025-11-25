import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPostById } from '../services/blogService';
import styles from './Blog.module.css';

function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await getPostById(id);
        setPost(data);
      } catch (err) {
        setError("No pudimos encontrar el artículo que buscas.");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-warning">{error || "Artículo no encontrado"}</div>
        <Link to="/blog" className="btn btn-primary mt-3">Volver al Blog</Link>
      </div>
    );
  }

  return (
    <div className={styles.blogContainer}>
      <div className="container">
        <div className={styles.postDetailContainer}>
          <Link to="/blog" className={styles.backButton}>
            ← Volver al Blog
          </Link>
          
          <div className={styles.detailHeader}>
            <h1 className={styles.detailTitle}>{post.title}</h1>
            <div className={styles.detailMeta}>
              <span>{new Date(post.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span>•</span>
              <span>Por {post.author}</span>
            </div>
          </div>

          <img src={post.image} alt={post.title} className={styles.detailImage} />

          <div 
            className={styles.detailContent}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </div>
      </div>
    </div>
  );
}

export default BlogPost;
