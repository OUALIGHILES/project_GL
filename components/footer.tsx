'use client'

import Link from 'next/link'
import { Mail } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 font-bold text-lg mb-4">
              <div className="w-8 h-8 bg-primary-foreground rounded-lg flex items-center justify-center">
                <span className="text-primary font-bold">DZ</span>
              </div>
              <span>Rentit</span>
            </div>
            <p className="text-sm opacity-90">Your trusted platform for renting items and earning money in Algeria.</p>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#about" className="opacity-90 hover:opacity-100">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-90 hover:opacity-100">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="font-semibold mb-4">Follow Us</h3>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30"
              >
                <span className="text-lg">f</span>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30"
              >
                <span className="text-lg">𝕏</span>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-primary-foreground/20 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm opacity-90">© 2025 DZ-Rentit. All rights reserved.</p>
            <p className="text-sm opacity-90 mt-4 md:mt-0">Made with ❤️ in Algeria</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
