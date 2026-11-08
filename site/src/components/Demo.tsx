"use client"

// Manual aesthetic experiment: compare original layout with bounded per-line correction.
import { useState, useEffect, useDeferredValue, useRef, useCallback, useMemo } from "react"
import { useMediaQuery, useClientValue } from "@/lib/clientValue"
import { GrayValueText } from "@overpunch/steadygray"

const SAMPLE = `A paragraph’s texture depends on its letterforms, spaces and line breaks. steadyGray estimates density for each detected line, then applies a bounded correction. This example lets you explore that change while keeping the detected words on each line. Some lines may receive no correction at the default tolerance. Spacing changes can affect line width and rhythm, so compare the result at the intended reading size. These measurements describe raster output; they do not establish a preference or reading benefit.`

/** Labelled range slider with value displayed below the track */
function Slider({ label, value, min, max, step, onChange, fmt, dimmed, title, describedBy }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string; dimmed?: boolean; title?: string; describedBy?: string }) {
	const valueId = `${label.replace(/\s+/g, '-').toLowerCase()}-value`
	return (
		<div className="flex flex-col gap-1" style={{ opacity: dimmed ? 0.4 : 1, transition: 'opacity 0.2s ease' }}>
			<span className="text-xs uppercase tracking-[0.18em] font-medium text-muted">{label}</span>
			<input
				type="range" min={min} max={max} step={step} value={value}
				aria-label={label} aria-describedby={`${valueId}${describedBy ? ` ${describedBy}` : ''}`}
				title={title}
				onChange={e => onChange(Number(e.target.value))}
				style={{ touchAction: 'pan-y', pointerEvents: dimmed ? 'none' : undefined }}
				disabled={dimmed}
			/>
			<span id={valueId} className="tabular-nums text-xs text-muted text-right">{fmt ? fmt(value) : value}</span>
		</div>
	)
}

/** Cursor icon SVG */
function CursorIcon() {
	return (
		<svg width="11" height="14" viewBox="0 0 11 14" fill="currentColor" aria-hidden>
			<path d="M0 0L0 11L3 8L5 13L6.8 12.3L4.8 7.3L8.5 7.3Z" />
		</svg>
	)
}

/** Gyroscope icon SVG — circle with rotation arrow */
function GyroIcon() {
	return (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
			<circle cx="7" cy="7" r="5.5" />
			<circle cx="7" cy="7" r="1.5" fill="currentColor" stroke="none" />
			<path d="M7 1.5 A5.5 5.5 0 0 1 12.5 7" strokeWidth="1.4" />
			<path d="M11.5 5.5 L12.5 7 L13.8 6" strokeWidth="1.2" />
		</svg>
	)
}

type Method = 'letter-spacing' | 'word-spacing' | 'font-weight' | 'font-width'

/** Default max adjustment and calibration factor per method. */
const METHOD_DEFAULTS: Record<Method, { max: number; cal: number }> = {
	'letter-spacing': { max: 0.05,  cal: 2    },
	'word-spacing':   { max: 0.05,  cal: 2    },
	'font-weight':    { max: 100,   cal: 1000 },
	'font-width':     { max: 20,    cal: 500  },
}

/** Slider config (min/max/step/decimals) for the maxAdjustment slider per method. */
const MAX_ADJ_CFG: Record<Method, { min: number; max: number; step: number; decimals: number; unit: string }> = {
	'letter-spacing': { min: 0.005, max: 0.15, step: 0.005, decimals: 3, unit: 'em'   },
	'word-spacing':   { min: 0.005, max: 0.15, step: 0.005, decimals: 3, unit: 'em'   },
	'font-weight':    { min: 10,    max: 300,  step: 5,     decimals: 0, unit: 'wt'   },
	'font-width':     { min: 1,     max: 50,   step: 0.5,   decimals: 1, unit: 'wdth' },
}

/** Slider config for the calibrationFactor slider per method. */
const CAL_CFG: Record<Method, { min: number; max: number; step: number; decimals: number }> = {
	'letter-spacing': { min: 0.5,  max: 5,    step: 0.1,  decimals: 1 },
	'word-spacing':   { min: 0.5,  max: 5,    step: 0.1,  decimals: 1 },
	'font-weight':    { min: 100,  max: 3000, step: 100,  decimals: 0 },
	'font-width':     { min: 50,   max: 2000, step: 50,   decimals: 0 },
}

export default function Demo() {
	const [maxAdjustment, setMaxAdjustment] = useState(0.05)
	const [calibrationFactor, setCalibrationFactor] = useState(2.0)
	const [method, setMethod] = useState<Method>('letter-spacing')
	const [adjusted, setAdjusted] = useState(true)

	// Interaction modes — mutually exclusive
	const [cursorMode, setCursorMode] = useState(false)
	const [gyroMode, setGyroMode] = useState(false)

	// Gyro-driven maxAdjustment — kept separate from slider state so slider value props
	// never change during gyro mode (preventing mobile scroll-to-input on orientation update)
	const [gyroMaxAdjustment, setGyroMaxAdjustment] = useState(0.05)

	// Detected capabilities — resolved client-side after mount
	const showCursor = useMediaQuery('(hover: hover)')
	const isTouch = useMediaQuery('(hover: none)')
	const hasOrientation = useClientValue(() => 'DeviceOrientationEvent' in window, false)
	const showGyro = isTouch && hasOrientation

	const containerRef = useRef<HTMLDivElement>(null)

	// Effective maxAdjustment: gyro-driven when gyroMode is active, slider-driven otherwise
	const effectiveMax = gyroMode ? gyroMaxAdjustment : maxAdjustment

	const dMax = useDeferredValue(effectiveMax)
	const dCal = useDeferredValue(calibrationFactor)
	const dMethod = useDeferredValue(method)

	// Cursor mode — Y controls maxAdjustment relative to the demo container (not window height)
	// Using container rect avoids sudden jumps when browser chrome resizes on mobile scroll
	useEffect(() => {
		if (!cursorMode) return
		const handleMove = (e: MouseEvent) => {
			const rect = containerRef.current?.getBoundingClientRect()
			if (!rect) {
				// Fallback: map against viewport if container is not yet measured
				setMaxAdjustment(parseFloat((0.01 + (1 - e.clientY / window.innerHeight) * 0.14).toFixed(3)))
				return
			}
			const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
			setMaxAdjustment(parseFloat((0.01 + (1 - relY) * 0.14).toFixed(3)))
		}
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setCursorMode(false)
		}
		window.addEventListener('mousemove', handleMove)
		window.addEventListener('keydown', handleKey)
		return () => {
			window.removeEventListener('mousemove', handleMove)
			window.removeEventListener('keydown', handleKey)
		}
	}, [cursorMode])

	// Gyro mode — beta (front/back tilt) controls maxAdjustment.
	// beta clamped [15, 90]: tilt forward (smaller beta) = lower adjustment, upright = higher.
	// Uses gyroMaxAdjustment so slider value props stay frozen during orientation events.
	// rAF throttle limits re-renders to one per frame.
	useEffect(() => {
		if (!gyroMode) return
		let rafId: number | null = null
		const handleOrientation = (e: DeviceOrientationEvent) => {
			if (rafId !== null) return
			rafId = requestAnimationFrame(() => {
				rafId = null
				if (e.beta !== null) {
					// beta [15, 90] → maxAdjustment [0.01, 0.15]
					const clamped = Math.max(15, Math.min(90, e.beta))
					setGyroMaxAdjustment(parseFloat((0.01 + ((clamped - 15) / 75) * 0.14).toFixed(3)))
				}
			})
		}
		window.addEventListener('deviceorientation', handleOrientation)
		return () => {
			window.removeEventListener('deviceorientation', handleOrientation)
			if (rafId !== null) cancelAnimationFrame(rafId)
		}
	}, [gyroMode])

	// Gyro permission denied state — shown briefly on the button
	const [gyroDenied, setGyroDenied] = useState(false)

	// Change method and reset max/calibration to per-method defaults
	const changeMethod = useCallback((m: Method) => {
		setCursorMode(false)
		setGyroMode(false)
		setMethod(m)
		setMaxAdjustment(METHOD_DEFAULTS[m].max)
		setCalibrationFactor(METHOD_DEFAULTS[m].cal)
	}, [])

	// Optional manual control — cursor position changes the spacing limit.
	const toggleCursor = useCallback(() => {
		setGyroMode(false)
		setCursorMode(v => !v)
	}, [])

	// Optional manual tilt control — no physiological or display calibration.
	const toggleGyro = useCallback(async () => {
		if (gyroMode) {
			setGyroMode(false)
			return
		}
		setCursorMode(false)
		const DOE = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
			requestPermission?: () => Promise<PermissionState>
		}
		try {
			if (typeof DOE.requestPermission === 'function') {
				const permission = await DOE.requestPermission()
				if (permission === 'granted') {
					setGyroMode(true)
				} else {
					// Show "Permission denied" on the button briefly
					setGyroDenied(true)
					setTimeout(() => setGyroDenied(false), 2500)
				}
			} else {
				setGyroMode(true)
			}
		} catch {
			setGyroDenied(true)
			setTimeout(() => setGyroDenied(false), 2500)
		}
	}, [gyroMode])

	// In font-weight mode, use font-weight (not fontVariationSettings) so per-line
	// weight adjustments on child spans are not overridden by an inherited "wght" axis.
	const sampleStyle = useMemo<React.CSSProperties>(() => method === 'font-weight'
		? {
			fontFamily: "var(--font-merriweather), serif",
			fontSize: "1.125rem",
			lineHeight: "1.8",
			fontWeight: 300,
		}
		: {
			fontFamily: "var(--font-merriweather), serif",
			fontSize: "1.125rem",
			lineHeight: "1.8",
			fontVariationSettings: '"wght" 300, "opsz" 18, "wdth" 100',
		}, [method])


	// Memoised method button titles to avoid recreation on every render
	const METHOD_TITLES = useMemo<Record<Method, string>>(() => ({
		'letter-spacing': 'Explore line texture by nudging the space between individual characters — works with any font',
		'word-spacing':   'Explore line texture by nudging the space between words',
		'font-weight':    'Explore line texture by varying font weight per line — requires a variable font with a wght axis',
		'font-width':     'Explore line texture by varying the condensed-to-extended width of each line — requires a variable font with a wdth axis',
	}), [])

	return (
		<div className="w-full" data-steadygray-demo>
			{/* Screen reader live region — announces mode changes */}
			<div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
				{cursorMode ? 'Cursor mode active. Move cursor up or down to adjust max correction. Press Escape to exit.' :
				 gyroMode ? 'Manual tilt control active. Tilt device to adjust the spacing limit.' : ''}
			</div>

			<div className="grid grid-cols-2 gap-6 mb-6">
				<Slider
					label={`Max adjustment (${MAX_ADJ_CFG[method].unit})`}
					value={maxAdjustment}
					min={MAX_ADJ_CFG[method].min}
					max={MAX_ADJ_CFG[method].max}
					step={MAX_ADJ_CFG[method].step}
					onChange={setMaxAdjustment}
					fmt={v => `${v.toFixed(MAX_ADJ_CFG[method].decimals)} ${MAX_ADJ_CFG[method].unit}`}
					title="Maximum allowed adjustment per line — larger values let steadyGray correct more unevenly-coloured lines, but may produce noticeable spacing shifts"
				/>
				<Slider
					label="Sensitivity"
					value={calibrationFactor}
					min={CAL_CFG[method].min}
					max={CAL_CFG[method].max}
					step={CAL_CFG[method].step}
					onChange={setCalibrationFactor}
					fmt={v => v.toFixed(CAL_CFG[method].decimals)}
					title="Controls how aggressively pixel-density differences between lines are interpreted — higher values cause steadyGray to treat lighter lines as more unequal and apply stronger corrections"
				/>
			</div>
			<div role="radiogroup" aria-label="Adjustment method" className="flex flex-wrap items-center gap-3 mb-4">
				<span className="text-xs uppercase tracking-[0.18em] font-medium text-muted" aria-hidden="true">Method</span>
				{(['letter-spacing', 'word-spacing', 'font-weight', 'font-width'] as const).map(v => (
					<button
						key={v}
						role="radio"
						aria-checked={method === v}
						onClick={() => changeMethod(v)}
						className="text-xs px-3 py-1 rounded-full border transition-opacity"
						style={{ borderColor: 'currentColor', opacity: method === v ? 1 : 0.5, background: method === v ? 'var(--btn-bg)' : 'transparent' }}
						title={METHOD_TITLES[v]}
					>{v}</button>
				))}

				{/* Cursor mode — desktop/hover-capable devices only */}
				{showCursor && (method === 'letter-spacing' || method === 'word-spacing') && (
					<button
						onClick={toggleCursor}
						aria-pressed={cursorMode}
						title="Move cursor vertically to control max adjustment"
						className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border transition-all ml-auto"
						style={{
							borderColor: 'currentColor',
							opacity: cursorMode ? 1 : 0.5,
							background: cursorMode ? 'var(--btn-bg)' : 'transparent',
						}}
					>
						<CursorIcon />
						<span>{cursorMode ? 'Esc to exit' : 'Cursor'}</span>
					</button>
				)}

				{/* Gyro mode — touch devices with DeviceOrientationEvent */}
				{showGyro && (method === 'letter-spacing' || method === 'word-spacing') && (
					<button
						onClick={toggleGyro}
						aria-pressed={gyroMode}
						title="Tilt your device front/back to control max adjustment"
						className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border transition-all ml-auto"
						style={{
							borderColor: 'currentColor',
							opacity: gyroMode || gyroDenied ? 1 : 0.5,
							background: gyroMode ? 'var(--btn-bg)' : 'transparent',
						}}
					>
						<GyroIcon />
						<span>{gyroDenied ? 'Permission denied' : gyroMode ? 'Tilt active' : 'Gyro'}</span>
					</button>
				)}

			</div>

			<div className="flex flex-wrap items-center gap-3 mb-4" aria-label="Paragraph comparison">
				<button type="button" aria-pressed={!adjusted} aria-controls="steadygray-preview" style={{ background: !adjusted ? 'var(--btn-bg)' : 'transparent' }} onClick={() => setAdjusted(false)} className="text-sm px-4 py-2 rounded-full border">Before</button>
				<button type="button" aria-pressed={adjusted} aria-controls="steadygray-preview" style={{ background: adjusted ? 'var(--btn-bg)' : 'transparent' }} onClick={() => setAdjusted(true)} className="text-sm px-4 py-2 rounded-full border">After</button>
				<button type="button" className="text-sm underline ml-auto" onClick={() => {
					changeMethod('letter-spacing')
					setGyroMaxAdjustment(0.05)
					setAdjusted(true)
				}}>Reset defaults</button>
			</div>
			<p className="text-xs text-muted mb-4">Choose Before and After to compare at the same width. After applies the selected settings; some lines may receive no correction. Reset restores letter-spacing, ±0.05 em and sensitivity 2.</p>
			<div ref={containerRef} data-steadygray-comparison>
				<p id="comparison-state" role="status" className="text-xs uppercase tracking-wide mb-3">
					{adjusted ? 'After — bounded correction' : 'Before — original layout'}
				</p>
				<div id="steadygray-preview" className="overflow-x-auto pb-2" tabIndex={0} role="region" aria-label="Paragraph preview" aria-describedby="comparison-state">
					<GrayValueText active={adjusted} maxAdjustment={dMax} calibrationFactor={dCal} method={dMethod} style={sampleStyle} data-steadygray-sample>
						{SAMPLE}
					</GrayValueText>
				</div>
			</div>
			<p className="text-xs text-muted mt-6" style={{ lineHeight: '1.8' }}>
				Aesthetic experiment: an off-screen raster estimate drives one bounded correction pass. It does not measure perception or establish a reading benefit. Spacing can change line width and rhythm; scroll the preview horizontally if a corrected line overflows.
			</p>
			<p className="text-xs text-muted mt-3">
				{cursorMode ? 'Manual control: move the cursor up/down to change the spacing limit. Press Esc to exit.' : gyroMode ? 'Manual control: tilt your device to change the spacing limit.' : `Selected limit: ±${effectiveMax.toFixed(MAX_ADJ_CFG[method].decimals)} ${MAX_ADJ_CFG[method].unit} via ${method}.`}
				{method === 'font-weight' || method === 'font-width' ? ` Continuous adjustment requires a variable font with a ${method === 'font-weight' ? 'wght' : 'wdth'} axis.` : ''}
			</p>
		</div>
	)
}
