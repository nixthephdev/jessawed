import { motion } from 'motion/react'

const letterRise = { hidden: { y: '115%' }, show: { y: '0%', transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] as const } } }

/** Letters that rise one by one (whole words never break); screen readers get the plain text. */
export function Letters({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            <span className="letters__word">
              {Array.from(word).map((letter, index) => (
                <span className="letters__mask" key={index}>
                  <motion.span className="letters__char" variants={letterRise}>{letter}</motion.span>
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </>
  )
}
