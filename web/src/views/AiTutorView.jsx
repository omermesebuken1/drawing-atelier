import React from "react";

const startPrompt="Drawing Atelier'i başlat. Yerel öğrenci klasörünü hazırla; yalnız gerekli tanışma sorularını sor ve Unit 1 Lesson 1'i öğret.";
const zipUrl="https://github.com/omermesebuken1/drawing-atelier/archive/refs/heads/main.zip";
const quickstartUrl="https://github.com/omermesebuken1/drawing-atelier/blob/main/QUICKSTART.md";

export function AiTutorView({mode}){
  const [copyState,setCopyState]=React.useState("idle");
  const promptRef=React.useRef(null);
  const copyPrompt=async()=>{
    try{
      await navigator.clipboard.writeText(startPrompt);
      setCopyState("copied");
    }catch{
      promptRef.current?.select();
      setCopyState("select");
    }
  };
  return <div className="page onboarding-page">
    <header className="editorial-header compact"><p className="unit-number">Yerel çalışma alanı</p><h1>AI öğretmeniyle çalış</h1><p className="subtitle">Ders, çizim incelemesi ve ilerleme kaydı aynı klasörde</p></header>
    <section className="onboarding-intro"><p>Public site kursu okumak içindir. Codex veya Claude ile açılan yerel klasör ise çizimini aktif dersin hedefiyle inceler, gerektiğinde kavramı yeniden öğretir ve yalnız gözlenebilir kanıt varsa ilerleme kaydını günceller.</p>{mode==="local"?<p className="local-ready">Bu arayüz yerel modda açık; öğrenci çalışma alanın hazır.</p>:null}</section>
    <ol className="onboarding-steps">
      <li><span className="step-number">01</span><div><h2>Projeyi indir</h2><p>ZIP dosyasını indirip normal bir klasöre çıkar. Ek Drawing Atelier hesabı, API anahtarı veya veritabanı gerekmez.</p><a className="primary compact-action" href={zipUrl}>ZIP’i indir</a></div></li>
      <li><span className="step-number">02</span><div><h2>Klasörü uygulamada aç</h2><p>Çıkan klasörü Codex Desktop ya da Claude Desktop/Cowork içinde çalışma klasörü olarak aç. Yerel web arayüzü isteğe bağlıdır; AI öğretmeni Node kurulmadan da klasör araçlarıyla başlayabilir.</p><a className="text-link" href={quickstartUrl} target="_blank" rel="noreferrer">Ayrıntılı hızlı başlangıç</a></div></li>
      <li><span className="step-number">03</span><div><h2>Başlangıç istemini gönder</h2><p>Aşağıdaki istemi kopyalayıp uygulamadaki sohbete gönder.</p><div className="prompt-box"><textarea ref={promptRef} readOnly value={startPrompt} aria-label="Drawing Atelier başlangıç istemi"/><button type="button" className="secondary" onClick={copyPrompt}>{copyState==="copied"?"Kopyalandı":"İstemi kopyala"}</button><span className="copy-status" role="status">{copyState==="select"?"Otomatik kopyalama engellendi; istem seçildi. Kopyalamak için klavye kısayolunu kullan.":""}</span></div></div></li>
    </ol>
    <section className="privacy-panel"><h2>“Yerel” tam olarak ne demek?</h2><p>Drawing Atelier’in kendi sunucusu, hesabı veya telemetrisi yoktur. Kalıcı profil, çizim kopyaları ve geri bildirim kayıtları Git tarafından yok sayılan <code>learner/</code> klasöründe tutulur. Ancak AI ile paylaştığın metin ve görseller seçtiğin Codex veya Claude hizmeti tarafından işlenir ve o hizmetin veri politikasına tabidir.</p><p>Hassas içerik paylaşmadan önce kullandığın sağlayıcının gizlilik ve veri kullanımı ayarlarını kontrol et.</p></section>
  </div>;
}
