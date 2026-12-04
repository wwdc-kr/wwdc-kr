'use client'

import { Squircle } from '@squircle-js/react'
import Link from 'next/link'
import { FaGithub, FaInstagram } from 'react-icons/fa'
import { KoreanFlag } from '@/lib/flag'

const CORNER_RADIUS = 32
const CORNER_SMOOTHING = 0.6

/** 기존 메인 화면의 채널 타일 묶음 */
export function ChannelGrid() {
  return (
    <section aria-label="소통 채널" className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-16 pb-10">
      <div className="mx-auto w-full max-w-2xl">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <div className="col-span-2 transition-transform duration-300 ease-out hover:scale-[1.01] motion-reduce:transform-none md:col-span-3">
            <Squircle
              className="flex h-44 w-full flex-col justify-between bg-gradient-to-br from-[#FF3B30] via-[#FF9500] to-[#FFCC00] p-6 shadow-xl"
              cornerRadius={CORNER_RADIUS}
              cornerSmoothing={CORNER_SMOOTHING}
            >
              <KoreanFlag height={48} width={48} />
              <div className="text-left">
                <span className="font-bold text-white text-xl">Swift Student Challenge 커뮤니티</span>
                <p className="mt-1 text-sm text-white/90">For all students, by SSC winners</p>
              </div>
            </Squircle>
          </div>

          {/* Discord, LinkedIn 타일은 당분간 숨겨요 (비공개) */}
          <Link
            className="group col-span-2 block"
            href="https://github.com/wwdc-kr"
            rel="noopener noreferrer"
            target="_blank"
          >
            <div className="h-full transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none">
              <Squircle
                className="flex h-44 w-full flex-col justify-between bg-[#24292F] p-6 shadow-xl"
                cornerRadius={CORNER_RADIUS}
                cornerSmoothing={CORNER_SMOOTHING}
              >
                <FaGithub className="h-12 w-12 text-white" />
                <div className="text-left">
                  <span className="font-bold text-white text-xl">GitHub</span>
                  <p className="mt-1 text-sm text-white/70">Explore our open source projects</p>
                </div>
              </Squircle>
            </div>
          </Link>

          <Link
            className="group col-span-2 block md:col-span-1"
            href="https://instagram.com/wwdc_scholars_kr"
            rel="noopener noreferrer"
            target="_blank"
          >
            <div className="h-full transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transform-none">
              <Squircle
                className="flex h-44 w-full flex-col justify-between bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCB045] p-6 shadow-xl"
                cornerRadius={CORNER_RADIUS}
                cornerSmoothing={CORNER_SMOOTHING}
              >
                <FaInstagram className="h-10 w-10 text-white" />
                <div className="text-left">
                  <span className="font-bold text-lg text-white">Instagram</span>
                  <p className="mt-1 text-sm text-white/80">Follow for updates</p>
                </div>
              </Squircle>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
