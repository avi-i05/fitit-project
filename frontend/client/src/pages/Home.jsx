import Hero from "../components/Hero";
import Categories from "../components/Categories";
import LatestProducts from "../components/LatestProducts";
import WhyChooseUs from "../components/WhyChooseUs";
import PromoBanner from "../components/PromoBanner";
import Testimonials from "../components/Testimonials";
import Newsletter from "../components/Newsletter"
import Footer from "../components/Footer";


const Home = () => {
  return (
    <>
      <Hero />
      <Categories />
      <LatestProducts />
      <PromoBanner/>
      <Testimonials/>
      <WhyChooseUs/>
      <Newsletter/>
      <Footer/>
    </>
  );
};

export default Home;
