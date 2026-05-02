import React, { createContext, useContext, useState, useEffect } from 'react';

const PaginationContext = createContext();

export const usePagination = () => {
  const context = useContext(PaginationContext);
  if (!context) {
    throw new Error('usePagination must be used within a PaginationProvider');
  }
  return context;
};

export const PaginationProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage, setProductsPerPage] = useState(8);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [products, setProducts] = useState([]);

  // Load pagination from localStorage on mount
  useEffect(() => {
    const savedPagination = localStorage.getItem('paginationState');
    
    if (savedPagination) {
      try {
        const pagination = JSON.parse(savedPagination);
        setCurrentPage(pagination.currentPage || 1);
        // Note: productsPerPage is kept at default 8, not restored from localStorage
        setTotalProducts(pagination.totalProducts || 0);
        setTotalPages(pagination.totalPages || 1);
        setProducts(pagination.products || []);
      } catch (error) {
        console.error('Error parsing saved pagination:', error);
        localStorage.removeItem('paginationState');
      }
    }
  }, []);

  // Save pagination to localStorage whenever it changes
  useEffect(() => {
    const paginationState = {
      currentPage,
      productsPerPage,
      totalProducts,
      totalPages,
      products
    };
    localStorage.setItem('paginationState', JSON.stringify(paginationState));
  }, [currentPage, productsPerPage, totalProducts, totalPages, products]);

  // Update pagination data
  const updatePagination = (data) => {
    if (data.products) setProducts(data.products);
    if (data.totalProducts !== undefined) setTotalProducts(data.totalProducts);
    if (data.totalPages !== undefined) setTotalPages(data.totalPages);
    if (data.currentPage !== undefined) setCurrentPage(data.currentPage);
  };

  // Go to specific page
  const goToPage = (page) => {
    setCurrentPage(page);
  };

  // Next page
  const nextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  // Previous page
  const prevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  // Reset pagination
  const resetPagination = () => {
    setCurrentPage(1);
    setProducts([]);
    setTotalProducts(0);
    setTotalPages(1);
  };

  const value = {
    currentPage,
    productsPerPage,
    totalProducts,
    totalPages,
    products,
    updatePagination,
    goToPage,
    nextPage,
    prevPage,
    resetPagination,
    setCurrentPage,
    setProducts,
    setTotalProducts,
    setTotalPages
  };

  return (
    <PaginationContext.Provider value={value}>
      {children}
    </PaginationContext.Provider>
  );
};

export default PaginationContext;
