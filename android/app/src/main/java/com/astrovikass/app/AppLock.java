package com.astrovikass.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/** फिंगरप्रिंट लॉक: ऐप खुलते ही (और 90 सेकंड बाहर रहकर लौटने पर) उँगली लगाकर खोलें। फ़ोन में फिंगरप्रिंट/पिन न हो तो लॉक नहीं लगता।
 *  एडमिन ऐप में हमेशा चालू; यूज़र ऐप में पहली बार पूछकर (बाद में AVApp.setLock से बदल सकते हैं)। */
class AppLock {
    static final int REQ = 77;
    static final long GRACE = 90000L;

    final Activity a;
    final FrameLayout overlay;
    final TextView msg;
    boolean showing;
    long leftAt;
    CancellationSignal cs;

    AppLock(Activity a, FrameLayout root) {
        this.a = a;
        overlay = new FrameLayout(a);
        overlay.setBackgroundColor(MainActivity.NAVY);
        overlay.setClickable(true);
        LinearLayout col = new LinearLayout(a);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER);
        col.setPadding(60, 60, 60, 60);
        ImageView logo = new ImageView(a);
        logo.setImageResource(R.drawable.splash);
        logo.setScaleType(ImageView.ScaleType.CENTER_INSIDE);
        col.addView(logo, new LinearLayout.LayoutParams(420, 420));
        TextView t = new TextView(a);
        t.setText(BuildConfig.IS_ADMIN ? "Astro Vikass • एडमिन" : "Astro Vikass");
        t.setTextColor(Color.parseColor("#F5C46B"));
        t.setTextSize(22); t.setTypeface(Typeface.DEFAULT_BOLD); t.setGravity(Gravity.CENTER);
        t.setPadding(0, 24, 0, 8);
        col.addView(t);
        msg = new TextView(a);
        msg.setText("🔒 ऐप लॉक है");
        msg.setTextColor(Color.WHITE); msg.setTextSize(15); msg.setGravity(Gravity.CENTER);
        msg.setPadding(0, 0, 0, 36);
        col.addView(msg);
        Button b = new Button(a);
        b.setText("👆 फिंगरप्रिंट से खोलें");
        b.setAllCaps(false); b.setTextSize(17); b.setTextColor(Color.parseColor("#14103A")); b.setTypeface(Typeface.DEFAULT_BOLD);
        GradientDrawable g = new GradientDrawable();
        g.setColor(Color.parseColor("#F5C46B")); g.setCornerRadius(80);
        b.setBackground(g); b.setPadding(70, 30, 70, 30);
        b.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { prompt(); } });
        col.addView(b);
        overlay.addView(col, new FrameLayout.LayoutParams(-1, -2, Gravity.CENTER));
        overlay.setVisibility(View.GONE);
        root.addView(overlay, new FrameLayout.LayoutParams(-1, -1));
    }

    SharedPreferences sp() { return a.getSharedPreferences("av", 0); }

    static boolean secure(Context c) {
        try { KeyguardManager k = (KeyguardManager) c.getSystemService(Context.KEYGUARD_SERVICE); return k != null && k.isDeviceSecure(); }
        catch (Exception e) { return false; }
    }

    /** एडमिन = डिफ़ॉल्ट चालू; यूज़र = डिफ़ॉल्ट बंद (पहली बार पूछते हैं) */
    boolean enabled() { return sp().getBoolean("lock", BuildConfig.IS_ADMIN) && secure(a); }

    void set(boolean on) { sp().edit().putBoolean("lock", on).putBoolean("lockAsked", true).apply(); }

    boolean asked() { return sp().getBoolean("lockAsked", BuildConfig.IS_ADMIN); }

    /** ऐप खुलने पर */
    void lockNow() { if (enabled()) { show(); prompt(); } }

    void onStop() { leftAt = System.currentTimeMillis(); }

    void onResume() {
        if (showing) { return; }
        if (leftAt > 0 && System.currentTimeMillis() - leftAt > GRACE && enabled()) { show(); prompt(); }
        leftAt = 0;
    }

    void show() { showing = true; overlay.setVisibility(View.VISIBLE); overlay.bringToFront(); }

    void unlock() { showing = false; overlay.setVisibility(View.GONE); leftAt = 0; }

    void prompt() {
        if (!showing) return;
        msg.setText("🔒 ऐप लॉक है");
        try {
            if (Build.VERSION.SDK_INT >= 28) {
                if (cs != null) { try { cs.cancel(); } catch (Exception e) { } }
                cs = new CancellationSignal();
                BiometricPrompt.Builder b = new BiometricPrompt.Builder(a)
                        .setTitle(BuildConfig.IS_ADMIN ? "Astro Vikass एडमिन" : "Astro Vikass")
                        .setSubtitle("फिंगरप्रिंट लगाकर ऐप खोलें");
                if (Build.VERSION.SDK_INT >= 30) {
                    b.setAllowedAuthenticators(android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_WEAK
                            | android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL);
                } else {
                    b.setNegativeButton("फ़ोन पिन/पैटर्न", a.getMainExecutor(), new android.content.DialogInterface.OnClickListener() {
                        @Override public void onClick(android.content.DialogInterface d, int w) { credential(); } });
                }
                b.build().authenticate(cs, a.getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { unlock(); }
                    @Override public void onAuthenticationError(int code, CharSequence s) { msg.setText("🔒 ऐप लॉक है — नीचे बटन दबाकर खोलें"); }
                });
                return;
            }
        } catch (Exception e) { }
        credential();
    }

    /** पुराने फ़ोन (Android 8 तक) / बैकअप: फ़ोन की अपनी लॉक-स्क्रीन (पिन/पैटर्न) */
    void credential() {
        try {
            KeyguardManager k = (KeyguardManager) a.getSystemService(Context.KEYGUARD_SERVICE);
            Intent i = k.createConfirmDeviceCredentialIntent(BuildConfig.IS_ADMIN ? "Astro Vikass एडमिन" : "Astro Vikass", "ऐप खोलने के लिए पुष्टि करें");
            if (i != null) { a.startActivityForResult(i, REQ); return; }
        } catch (Exception e) { }
        unlock();   // लॉक-स्क्रीन ही नहीं ➜ बंद न रखें
    }

    boolean onResult(int req, int res) {
        if (req != REQ) return false;
        if (res == Activity.RESULT_OK) unlock(); else msg.setText("🔒 ऐप लॉक है — नीचे बटन दबाकर खोलें");
        return true;
    }
}
