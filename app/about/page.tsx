'use client'

import React from "react"
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Users, Handshake, Globe, Award, Heart, Star, MapPin, Phone, Mail } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function AboutPage() {
  const { t } = useLanguage()

  // Team members data
  const teamMembers = [
    {
      name: 'Ahmed Benali',
      role: t('ceoFounder'),
      image: '/placeholder.svg',
      bio: t('ceoBio'),
      social: { twitter: '#', linkedin: '#' }
    },
    {
      name: 'Fatima Zahra',
      role: t('cto'),
      image: '/placeholder.svg',
      bio: t('ctoBio'),
      social: { twitter: '#', linkedin: '#' }
    },
    {
      name: 'Karim Belhadj',
      role: t('leadDeveloper'),
      image: '/placeholder.svg',
      bio: t('leadDeveloperBio'),
      social: { twitter: '#', linkedin: '#' }
    },
    {
      name: 'Nadia Cherif',
      role: t('marketingDirector'),
      image: '/placeholder.svg',
      bio: t('marketingDirectorBio'),
      social: { twitter: '#', linkedin: '#' }
    }
  ]

  // Stats data
  const stats = [
    { value: '10k+', label: t('itemsRented') },
    { value: '5k+', label: t('happyCustomers') },
    { value: '200+', label: t('citiesServed') },
    { value: '24/7', label: t('supportAvailable') }
  ]

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-background to-muted">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-background py-20 md:py-32 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full mix-blend-soft-light filter blur-3xl animate-blob"></div>
            <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-secondary/10 rounded-full mix-blend-soft-light filter blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-1/4 left-1/2 w-80 h-80 bg-accent/10 rounded-full mix-blend-soft-light filter blur-3xl animate-blob animation-delay-4000"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 animate-fade-in-up">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                  <Heart className="w-4 h-4" />
                  <span>{t('passionForCommunity')}</span>
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary leading-tight tracking-tight mb-6 animate-fade-in-up">
                {t('aboutUs')}
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto animate-fade-in-up animation-delay-200">
                {t('aboutSubtitle')}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-400">
                <Link href="/auth/signup">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 min-w-[200px]">
                    {t('getStarted')}
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5 px-8 py-6 text-lg rounded-xl shadow-md hover:shadow-lg transition-all duration-300 min-w-[200px]">
                    {t('contactUs')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="text-center p-6 bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group"
              >
                <div className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                {t('ourStory')}
              </h2>
              <p className="text-lg text-muted-foreground">
                {t('ourStoryParagraph1')}
              </p>
              <p className="text-lg text-muted-foreground">
                {t('ourStoryParagraph2')}
              </p>
              <p className="text-lg text-muted-foreground">
                {t('ourStoryParagraph3')}
              </p>
              
              <div className="pt-4">
                <Link href="/auth/signup">
                  <Button className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                    {t('joinOurCommunity')}
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-xl">
                <Image
                  src="/placeholder.svg"
                  alt={t('ourStoryImageAlt')}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary/10 rounded-2xl -z-10"></div>
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-secondary/10 rounded-2xl -z-10"></div>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-20 bg-muted">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {t('missionAndVision')}
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                {t('missionAndVisionSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Mission */}
              <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-4">{t('ourMission')}</h3>
                <p className="text-lg text-muted-foreground">
                  {t('ourMissionDescription')}
                </p>
              </div>

              {/* Vision */}
              <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-4">{t('ourVision')}</h3>
                <p className="text-lg text-muted-foreground">
                  {t('ourVisionDescription')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('ourValues')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              {t('ourValuesSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('community')}</h3>
              <p className="text-muted-foreground">
                {t('communityDescription')}
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('trust')}</h3>
              <p className="text-muted-foreground">
                {t('trustDescription')}
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <Handshake className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('sustainability')}</h3>
              <p className="text-muted-foreground">
                {t('sustainabilityDescription')}
              </p>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-20 bg-muted">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {t('meetOurTeam')}
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                {t('teamSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {teamMembers.map((member, index) => (
                <div 
                  key={index} 
                  className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="p-6 text-center">
                    <div className="relative mx-auto w-32 h-32 rounded-full overflow-hidden mb-4">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">{member.name}</h3>
                    <p className="text-primary font-medium mb-3">{member.role}</p>
                    <p className="text-muted-foreground text-sm">
                      {member.bio}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary to-secondary rounded-3xl p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              {t('readyToJoin')}
            </h2>
            <p className="text-primary-foreground/90 text-lg mb-8 max-w-2xl mx-auto">
              {t('readyToJoinDescription')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 min-w-[200px]">
                  {t('getStarted')}
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl shadow-md hover:shadow-lg transition-all duration-300 min-w-[200px]">
                  {t('contactUs')}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}