package com.alnur.iptv;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.view.MotionEvent;
import android.view.View;

/** Progress bar like the iPhone player: white = watched, grey = already loaded, faint = not loaded yet. Drag to seek. */
public class ScrubBar extends View {
    public interface Listener { void onScrub(float fraction, boolean done); }
    float value, buffered;
    boolean dragging;
    Listener listener;
    final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    final float d;

    public ScrubBar(Context c) { super(c); d = c.getResources().getDisplayMetrics().density; }

    void set(float v, float b) { if (dragging) return; value = clamp(v); buffered = Math.max(value, clamp(b)); invalidate(); }
    static float clamp(float v) { return Math.max(0, Math.min(1, v)); }

    @Override protected void onDraw(Canvas c) {
        float w = getWidth(), cy = getHeight() / 2f, th = (dragging ? 8 : 5) * d, r = th / 2f, pad = 11 * d, tw = w - 2 * pad;
        p.setColor(Color.argb(56, 255, 255, 255));
        c.drawRoundRect(pad, cy - r, pad + tw, cy + r, r, r, p);
        p.setColor(Color.argb(140, 255, 255, 255));
        c.drawRoundRect(pad, cy - r, pad + tw * buffered, cy + r, r, r, p);
        p.setColor(Color.WHITE);
        c.drawRoundRect(pad, cy - r, pad + tw * value, cy + r, r, r, p);
        p.setShadowLayer(2 * d, 0, d, Color.argb(90, 0, 0, 0));
        c.drawCircle(pad + tw * value, cy, (dragging ? 11 : 8) * d, p);
        p.clearShadowLayer();
    }

    @Override public boolean onTouchEvent(MotionEvent e) {
        float pad = 11 * d, f = clamp((e.getX() - pad) / Math.max(1, getWidth() - 2 * pad));
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN: dragging = true; getParent().requestDisallowInterceptTouchEvent(true); // fall through
            case MotionEvent.ACTION_MOVE: value = f; invalidate(); if (listener != null) listener.onScrub(f, false); return true;
            case MotionEvent.ACTION_UP: case MotionEvent.ACTION_CANCEL:
                value = f; dragging = false; invalidate(); if (listener != null) listener.onScrub(f, true); return true;
            default: return true;
        }
    }
}
