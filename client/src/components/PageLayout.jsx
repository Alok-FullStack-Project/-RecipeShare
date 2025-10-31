import React from 'react';
import Header from './Header';
import Footer from './Footer';

/**
 * PageLayout wraps pages to provide consistent header/footer and centered container.
 * Usage:
 *   <PageLayout>
 *     <YourPageContent />
 *   </PageLayout>
 */
const PageLayout = ({ children, narrow = false }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-orange-50 to-white">
      <Header />
      <main
        className={`flex-1 py-8 ${
          narrow ? 'max-w-3xl' : 'max-w-6xl'
        } mx-auto px-4`}
      >
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PageLayout;
