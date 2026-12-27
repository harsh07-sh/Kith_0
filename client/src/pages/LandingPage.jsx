import { useEffect, useState } from 'react';
import HeroSection from '../components/landing/HeroSection';
import InterestDiscoverySection from '../components/landing/InterestDiscoverySection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import TrendingEventsSection from '../components/landing/TrendingEventsSection';
import CommunitiesSection from '../components/landing/CommunitiesSection';
import SocialProofSection from '../components/landing/SocialProofSection';
import FinalCTASection from '../components/landing/FinalCTASection';
import { api } from '../services/api';

export default function LandingPage() {
  const [events, setEvents] = useState([]);
  const [communities, setCommunities] = useState([]);

  useEffect(() => {
    api
      .get('/events')
      .then((res) => setEvents(res.events || []))
      .catch(() => {});
    api
      .get('/communities')
      .then((res) => setCommunities(res.communities || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      <HeroSection />
      <InterestDiscoverySection />
      <HowItWorksSection />
      <TrendingEventsSection events={events} />
      <CommunitiesSection communities={communities} />
      <SocialProofSection />
      <FinalCTASection />
    </div>
  );
}
