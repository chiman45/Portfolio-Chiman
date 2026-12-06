import type { ArtKey } from '../../data/projects'

/**
 * Project-specific technical illustrations, drawn as SVG so they stay crisp and cost nothing to load.
 * `fg` is the line colour, `hi` the highlight. Add a case here when you add a new ArtKey.
 */
export function Artwork({ art, fg, hi }: { art: ArtKey; fg: string; hi: string }) {
  const mono = { fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: 0.6, fill: fg } as const
  const common = { fill: 'none', stroke: fg, strokeWidth: 1.5 } as const

  return (
    <svg viewBox="0 0 400 320" className="h-full w-full" role="img" aria-label={`${art} illustration`}>
      {art === 'botweave' && (
        <g {...common}>
          {(
            [
              [70, 62, 'WHATSAPP'],
              [70, 258, 'IVR / VOICE'],
              [330, 62, 'DATABASE'],
              [330, 258, 'DOCUMENTS'],
              [200, 290, 'WORKFLOWS'],
            ] as const
          ).map(([x, y, label]) => (
            <g key={label}>
              <path d={`M200 160 L${x} ${y}`} className="anim-dash" />
              <rect x={x - 48} y={y - 15} width="96" height="30" fill={hi} stroke={fg} />
              <text x={x} y={y + 3.5} textAnchor="middle" stroke="none" style={mono} fill={fg}>
                {label}
              </text>
            </g>
          ))}
          <path d="M200 104 248 132v56l-48 28-48-28v-56z" fill={fg} />
          <path d="M200 120 234 140v40l-34 20-34-20v-40z" stroke={hi} />
          <text x="200" y="166" textAnchor="middle" stroke="none" style={{ ...mono, fontSize: 15, fill: hi }}>
            AGENT
          </text>
          <path d="M40 150h18l5-14 8 30 8-40 8 34 5-10h14" stroke={fg} />
          <text x="18" y="24" stroke="none" style={mono}>
            FIG.01 — NO-CODE AGENT GRAPH
          </text>
        </g>
      )}

      {art === 'janmitra' && (
        <g {...common}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${44 + i * 14} ${96 - i * 14})`}>
              <path d="M0 0h74l18 18v112H0z" fill={i === 2 ? hi : 'none'} stroke={i === 2 ? hi : fg} />
              {i === 2 &&
                [34, 48, 62, 76, 90, 104].map((y, k) => (
                  <path key={y} d={`M12 ${y}h${k === 2 || k === 3 ? 68 : 52}`} stroke={k === 2 || k === 3 ? fg : '#fff'} strokeWidth={k === 2 || k === 3 ? 5 : 1.5} />
                ))}
            </g>
          ))}
          <path d="M176 150h36" className="anim-dash" />
          {(['RETRIEVE', 'RERANK', 'ANSWER'] as const).map((s, i) => (
            <g key={s} transform={`translate(214 ${84 + i * 50})`}>
              <rect width="120" height="34" fill={i === 2 ? fg : 'none'} />
              <text x="60" y="21" textAnchor="middle" stroke="none" style={{ ...mono, fill: i === 2 ? hi : fg }}>
                {`0${i + 1} ${s}`}
              </text>
              {i < 2 && <path d="M60 34v16" className="anim-dash" />}
            </g>
          ))}
          {(['अ', 'A', 'অ'] as const).map((ch, i) => (
            <g key={ch} transform={`translate(${232 + i * 42} 258)`}>
              <circle r="15" />
              <text y="5" textAnchor="middle" stroke="none" style={{ fill: fg, fontSize: 14, fontWeight: 700 }}>
                {ch}
              </text>
            </g>
          ))}
          <text x="18" y="24" stroke="none" style={mono}>
            FIG.02 — GROUNDED RETRIEVAL
          </text>
        </g>
      )}

      {art === 'brts' && (
        <g {...common}>
          <g strokeOpacity="0.18">
            {[60, 120, 180, 240, 300, 360].map((x) => (
              <path key={x} d={`M${x} 40V300`} />
            ))}
            {[80, 140, 200, 260].map((y) => (
              <path key={y} d={`M20 ${y}H380`} />
            ))}
          </g>
          <path id="brts-route" d="M40 262 H132 L172 200 H250 L290 120 H366" strokeWidth="5" stroke={hi} strokeLinejoin="round" />
          <path d="M92 78 L172 200 M250 200 L318 276" strokeOpacity="0.5" strokeDasharray="3 5" />
          {[
            [40, 262],
            [132, 262],
            [172, 200],
            [250, 200],
            [290, 120],
            [366, 120],
          ].map(([x, y], i) => (
            <g key={i}>
              <rect x={x - 6} y={y - 6} width="12" height="12" fill={fg} stroke="none" />
              <text x={x - 8} y={y - 14} stroke="none" style={mono}>{`S${i + 1}`}</text>
            </g>
          ))}
          <g>
            <rect x="-13" y="-9" width="26" height="18" fill={fg} stroke={hi} strokeWidth="2" />
            <animateMotion dur="9s" repeatCount="indefinite" rotate="auto">
              <mpath href="#brts-route" />
            </animateMotion>
          </g>
          <g className="anim-blink">
            <rect x="318" y="34" width="8" height="8" fill={hi} stroke="none" />
          </g>
          <text x="332" y="42" stroke="none" style={mono}>
            LIVE
          </text>
          <text x="18" y="24" stroke="none" style={mono}>
            FIG.03 — ROUTE TRACKING
          </text>
        </g>
      )}

      {art === 'deploy' && (
        <g {...common}>
          <rect x="18" y="52" width="230" height="34" fill={fg} />
          <text x="30" y="73" stroke="none" style={{ ...mono, fontSize: 11, fill: hi }}>
            $ deployagent deploy
          </text>
          <rect x="236" y="62" width="7" height="14" fill={hi} stroke="none" className="anim-blink" />
          <path d="M49 86v44" className="anim-dash" />
          {(['VALIDATE', 'BUILD', 'PUSH', 'DEPLOY', 'HEALTH'] as const).map((s, i) => (
            <g key={s} transform={`translate(${18 + i * 74} 130)`}>
              <rect width="62" height="40" fill={i === 4 ? fg : hi} />
              <text x="31" y="17" textAnchor="middle" stroke="none" style={{ ...mono, fontSize: 7.5, fill: i === 4 ? hi : fg, opacity: 0.6 }}>
                {`0${i + 1}`}
              </text>
              <text x="31" y="30" textAnchor="middle" stroke="none" style={{ ...mono, fontSize: 8, fill: i === 4 ? hi : fg }}>
                {s}
              </text>
              {i < 4 && <path d="M62 20h12" className="anim-dash" />}
            </g>
          ))}
          {/* rollback path from the health check to the last good deploy */}
          <path d="M345 170v44H271v-44" strokeDasharray="4 6" className="anim-dash" />
          <path d="M265 180l6-10 6 10" />
          <text x="282" y="232" stroke="none" style={mono}>
            ROLLBACK
          </text>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${40 + i * 62} 238)`}>
              <path d="M22 0 44 12v24L22 48 0 36V12z" fill={i === 1 ? fg : 'none'} />
              <circle cx="22" cy="24" r="5" fill={i === 1 ? hi : 'none'} stroke={i === 1 ? hi : fg} />
            </g>
          ))}
          <text x="40" y="304" stroke="none" style={mono}>
            ECS FARGATE
          </text>
          <text x="18" y="24" stroke="none" style={mono}>
            FIG.04 — DEPLOY PIPELINE
          </text>
        </g>
      )}

      {art === 'robotics' && (
        <g {...common}>
          <path d="M60 286h120M84 286v-26h72v26" />
          {/* swept envelope */}
          <path d="M120 260m-112 0a112 112 0 0 1 60-99" strokeDasharray="3 4" strokeOpacity="0.6" />
          <path d="M120 260m190 0a190 190 0 0 0-70-147" strokeDasharray="3 4" strokeOpacity="0.35" />

          {/* shoulder: everything above J1 swings together */}
          <g className="arm-j1">
            <path d="M120 260 170 160" strokeWidth="16" strokeLinecap="round" />
            <path d="M120 260 170 160" strokeWidth="3" stroke={hi} strokeDasharray="2 8" className="anim-dash" />

            {/* elbow */}
            <g className="arm-j2">
              <path d="M170 160 282 118" strokeWidth="16" strokeLinecap="round" />
              <path d="M170 160 282 118" strokeWidth="3" stroke={hi} strokeDasharray="2 8" className="anim-dash" />

              {/* gripper jaws open and close */}
              <path d="M296 110l34-18v14l-16 8z" fill={fg} className="arm-jaw-a" />
              <path d="M296 126l34 18v-14l-16-8z" fill={fg} className="arm-jaw-b" />
              <circle cx="282" cy="118" r="17" fill={hi} stroke={fg} strokeWidth="3" />
              <circle cx="282" cy="118" r="4" fill={fg} stroke="none" />
              <text x="306" y="150" stroke="none" style={mono}>
                J3
              </text>
            </g>

            <circle cx="170" cy="160" r="17" fill={hi} stroke={fg} strokeWidth="3" />
            <circle cx="170" cy="160" r="4" fill={fg} stroke="none" />
            <text x="194" y="186" stroke="none" style={mono}>
              J2
            </text>
          </g>

          <circle cx="120" cy="260" r="17" fill={hi} stroke={fg} strokeWidth="3" />
          <circle cx="120" cy="260" r="4" fill={fg} stroke="none" />
          <text x="144" y="282" stroke="none" style={mono}>
            J1
          </text>

          <path d="M230 286h120M230 280v12M350 280v12" strokeOpacity="0.6" />
          <text x="262" y="278" stroke="none" style={mono}>
            REACH
          </text>
          <text x="18" y="24" stroke="none" style={mono}>
            FIG.05 — MANIPULATOR STUDY
          </text>
        </g>
      )}

      {art === 'experiments' && (
        <g {...common}>
          {Array.from({ length: 20 }).map((_, i) => {
            const x = 40 + (i % 5) * 66
            const y = 50 + Math.floor(i / 5) * 62
            const kind = (i * 7 + 3) % 5
            const solid = i === 2 || i === 8 || i === 16
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect width="54" height="50" fill={solid ? fg : 'none'} strokeOpacity={solid ? 1 : 0.5} />
                <g transform="translate(27 25)" stroke={solid ? hi : fg}>
                  {kind === 0 && <circle r="10" />}
                  {kind === 1 && <path d="M-10 0h20M0-10v20" />}
                  {kind === 2 && <path d="M0-11 11 9H-11z" />}
                  {kind === 3 && <path d="M-9-9h18v18h-18z" className="anim-dash" />}
                  {kind === 4 && <path d="M-11 4l6-8 5 6 5-10 6 12" />}
                </g>
              </g>
            )
          })}
          <text x="18" y="24" stroke="none" style={mono}>
            FIG.06 — LAB INDEX
          </text>
        </g>
      )}
    </svg>
  )
}
