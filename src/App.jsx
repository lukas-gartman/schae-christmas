import { useEffect, useRef, useState } from 'react'
import './Gift.css'

const assetBase = `${import.meta.env.BASE_URL}assets/`

function App() {
  const [activeScene, setActiveScene] = useState(0)
  const [hasRevealed, setHasRevealed] = useState(false)
  const [isRolling, setIsRolling] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [audioUnavailable, setAudioUnavailable] = useState(false)
  const audioRef = useRef(null)
  const drumrollRef = useRef(null)
  const drumrollTimeoutRef = useRef(null)

  useEffect(() => {
    const scenes = document.querySelectorAll('[data-scene]')
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleScene = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0]

        if (visibleScene) {
          setActiveScene(Number(visibleScene.target.dataset.scene))
        }

        entries.forEach((entry) => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting)
        })
      },
      { threshold: [0.35, 0.6, 0.85] },
    )

    scenes.forEach((scene) => observer.observe(scene))
    return () => {
      observer.disconnect()
      window.clearTimeout(drumrollTimeoutRef.current)
    }
  }, [])

  async function revealGift() {
    window.clearTimeout(drumrollTimeoutRef.current)
    setIsRolling(false)
    setHasRevealed(true)
    setAudioUnavailable(false)

    try {
      await audioRef.current.play()
      setAudioPlaying(true)
    } catch {
      setAudioUnavailable(true)
      setAudioPlaying(false)
    }
  }

  function scheduleReveal() {
    window.clearTimeout(drumrollTimeoutRef.current)
    drumrollTimeoutRef.current = window.setTimeout(revealGift, 2800)
  }

  function startDrumroll() {
    if (isRolling) return

    setIsRolling(true)
    if (!drumrollRef.current) {
      scheduleReveal()
      return
    }

    drumrollRef.current.currentTime = 0
    drumrollRef.current.play().catch(scheduleReveal)
  }

  async function toggleSoundtrack() {
    if (!audioRef.current) return

    if (audioPlaying) {
      audioRef.current.pause()
      setAudioPlaying(false)
      return
    }

    try {
      await audioRef.current.play()
      setAudioUnavailable(false)
      setAudioPlaying(true)
    } catch {
      setAudioUnavailable(true)
    }
  }

  return (
    <main className="story">
      <div className="snow-layer" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => <i key={index} style={{ '--flake': index }} />)}
      </div>
      <nav className={`story-nav nav-scene-${activeScene + 1}`} aria-label="Story scenes">
        <span className="story-count">{String(activeScene + 1).padStart(2, '0')} / 04</span>
        <div className="story-dots">
          {['Christmas', 'The night', 'The reveal', 'The details'].map((label, index) => (
            <a
              key={label}
              href={`#scene-${index + 1}`}
              aria-label={`Scene ${index + 1}: ${label}`}
              aria-current={activeScene === index ? 'step' : undefined}
              className={activeScene === index ? 'story-dot is-active' : 'story-dot'}
            />
          ))}
        </div>
      </nav>

      <section className="scene scene-christmas" id="scene-1" data-scene="0" aria-labelledby="greeting-title">
        <div className="scene-inner greeting-layout">
          <p className="eyebrow">A little Christmas surprise</p>
          <p className="greeting-kicker">For Schae, with love</p>
          <h1 id="greeting-title">Merry Christmas <em>Schae!</em></h1>
          <a className="text-link light-link" href="#scene-2">There's one more thing<span aria-hidden="true">↓</span></a>
          <figure className="photo-slot christmas-photo-slot">
            <img src={`${assetBase}christmas-with-schae.jpg`} alt="A Christmas photo of Schae" onLoad={(event) => event.currentTarget.parentElement.classList.add('has-image')} onError={(event) => { event.currentTarget.hidden = true }} />
            {/* <figcaption>Add a Christmas photo</figcaption> */}
          </figure>
          <div className="ornament ornament-one" aria-hidden="true">✳</div>
          <div className="ornament ornament-two" aria-hidden="true">✳</div>
          <div className="light-string" aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <i key={index} style={{ '--light': index }} />)}</div>
          <p className="scene-index">01 <span>/</span> 04</p>
        </div>
      </section>

      <section className="scene scene-build" id="scene-2" data-scene="1" aria-labelledby="build-title">
        <div className="scene-inner build-layout">
          <div className="build-copy">
            <p className="eyebrow">A midsummer night in Gothenburg</p>
                <h2 id="build-title">Gothenburg.<br />July 2027.</h2>
                <p className="supporting-copy">A summer evening at Scandinavium.</p>
          </div>
          <div className="stage-art" aria-label="Concert-stage artwork">
            <img
              className="stage-photo"
              src={`${assetBase}gothenburg-night.jpg`}
              alt="A packed indoor concert arena lit by the stage"
              onError={(event) => { event.currentTarget.hidden = true }}
            />
            <div className="stage-beam stage-beam-left" aria-hidden="true" />
            <div className="stage-beam stage-beam-right" aria-hidden="true" />
            <div className="stage-line" aria-hidden="true" />
            <p className="stage-caption">SCANDINAVIUM<br /><span>GOTHENBURG · 2027</span></p>
            <span className="stage-number" aria-hidden="true">LIVE</span>
          </div>
          <figure className="photo-slot memory-photo-slot">
                <img src={`${assetBase}concert-memory.jpg`} alt="A favorite concert memory" onLoad={(event) => event.currentTarget.parentElement.classList.add('has-image')} onError={(event) => { event.currentTarget.hidden = true }} />
            <figcaption>Add a favorite photo</figcaption>
          </figure>
          <a className="text-link" href="#scene-3">Turn it up <span aria-hidden="true">↓</span></a>
          <p className="scene-index">02 <span>/</span> 04</p>
        </div>
      </section>

      <section className={`scene scene-reveal${isRolling ? ' is-rolling' : ''}${hasRevealed ? ' is-revealed' : ''}`} id="scene-3" data-scene="2" aria-label="Concert gift reveal">
        <div className="scene-inner reveal-layout">
          <p className="eyebrow">Ready, Schae?</p>
          {isRolling ? (
            <div className="drumroll-scene" role="status" aria-live="polite">
              <span className="drumroll-prop drumroll-prop-left" aria-hidden="true">🥁</span>
              <p>DRUMROLL, PLEASE!</p>
              <span className="drumroll-caption">The suspense is legally excessive</span>
              <span className="drumroll-prop drumroll-prop-right" aria-hidden="true">🥁</span>
              <span className="drumroll-burst" aria-hidden="true">✦　✳　✦</span>
            </div>
          ) : !hasRevealed ? (
            <>
              <p className="reveal-prelude">Tap when you’re ready</p>
              <button className="reveal-button" type="button" onClick={startDrumroll}>
                <span className="button-mark" aria-hidden="true">▶</span>
                Reveal your gift
              </button>
            </>
          ) : (
            <div className="revealed-content" aria-live="polite">
              <div className="reveal-copy">
                <p className="reveal-prelude">This summer, live in Gothenburg</p>
                <h2>Nickelback<span>!</span></h2>
                <p className="tour-name">Everything Under The Sun Tour</p>
                <div className="sound-wave" aria-hidden="true">
                  {Array.from({ length: 31 }, (_, index) => <i key={index} style={{ '--bar': index }} />)}
                </div>
                <button className="audio-toggle" type="button" onClick={toggleSoundtrack} aria-pressed={audioPlaying}>
                  {audioPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
                </button>
                {audioUnavailable && <p className="audio-note" role="status">Add your track at public/assets/nickelback-reveal.mp3 to hear it.</p>}
                <a className="text-link" href="#scene-4">See the tickets <span aria-hidden="true">↓</span></a>
              </div>
              <figure className="tour-artwork">
                <img src={`${assetBase}nickelback-tour-poster.jpg`} alt="Nickelback Everything Under The Sun Tour artwork" />
              </figure>
            </div>
          )}
          <p className="scene-index">03 <span>/</span> 04</p>
        </div>
        <audio
          ref={drumrollRef}
          src={`${assetBase}drumroll.mp3`}
          preload="auto"
          onEnded={revealGift}
          onError={() => {
            if (isRolling) scheduleReveal()
          }}
        />
        <audio
          ref={audioRef}
          src={`${assetBase}nickelback-reveal.mp3`}
          preload="none"
          onEnded={() => setAudioPlaying(false)}
          onError={() => {
            setAudioUnavailable(true)
            setAudioPlaying(false)
          }}
        />
      </section>

      <section className="scene scene-details" id="scene-4" data-scene="3" aria-labelledby="details-title">
        <div className="scene-inner details-layout">
          <div className="details-copy">
            <p className="eyebrow">Save the date</p>
            <h2 id="details-title">Two tickets.<br /><em>Nickelback.</em></h2>
            <div className="event-details">
              <div className="event-date"><span>Sunday</span><strong>11<span> JUL</span></strong><span>2027</span></div>
              <div className="event-place">
                {/* <p className="detail-label">THE VENUE</p> */}
                <p className="venue-name">Scandinavium</p>
                <p className="city-name">Gothenburg, Sweden</p>
              </div>
            </div>
            {/* <p className="sign-off">From Lukas</p> */}
          </div>
          <figure className="ticket-photo-slot">
            <img src={`${assetBase}two-tickets.png`} alt="The two concert tickets for Schae" onLoad={(event) => { event.currentTarget.parentElement.classList.add('has-image'); event.currentTarget.nextElementSibling.hidden = true }} onError={(event) => { event.currentTarget.hidden = true }} />
            <div className="ticket-placeholder" aria-hidden="true">
              <span className="ticket-hole" />
              <span className="ticket-kicker">YOUR TICKETS</span>
              <strong>Nickelback</strong>
              <span>Scandinavium · Gothenburg</span>
              <span>11 July 2027</span>
              <span className="ticket-hole" />
            </div>
          </figure>
          <p className="scene-index">04 <span>/</span> 04</p>
        </div>
      </section>
    </main>
  )
}

export default App
