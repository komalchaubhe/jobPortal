"use client"

import Link from "next/link"
import { Github, Linkedin, Twitter, Mail } from "lucide-react"
import { FOOTER_CONFIG } from "@/constants/footerConfig"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-slate-100 border-t border-slate-800">
      <div className="container mx-auto px-4 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-white bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">{FOOTER_CONFIG.BRAND.NAME}</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              {FOOTER_CONFIG.BRAND.DESCRIPTION}
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-700 hover:bg-blue-600 transition-colors shadow-md hover:shadow-lg"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-700 hover:bg-blue-600 transition-colors shadow-md hover:shadow-lg"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-700 hover:bg-blue-600 transition-colors shadow-md hover:shadow-lg"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-700 hover:bg-blue-600 transition-colors shadow-md hover:shadow-lg"
                aria-label="Email"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-bold text-white text-lg">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {FOOTER_CONFIG.QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-slate-300 hover:text-blue-400 transition-colors font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h4 className="font-bold text-white text-lg">Resources</h4>
            <ul className="space-y-2 text-sm">
              {FOOTER_CONFIG.RESOURCES.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-slate-300 hover:text-blue-400 transition-colors font-medium">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="font-bold text-white text-lg">Legal</h4>
            <ul className="space-y-2 text-sm">
              {FOOTER_CONFIG.LEGAL.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-slate-300 hover:text-blue-400 transition-colors font-medium">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-700 my-8"></div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-slate-300">
          <p>&copy; {currentYear} Job Portal. All rights reserved.</p>
          <p className="mt-4 md:mt-0">
            Made with <span className="text-red-400">❤</span> by Job Portal Team
          </p>
        </div>
      </div>
    </footer>
  )
}
