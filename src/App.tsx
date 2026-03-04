import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

// CONFIG
const BUCKET = "servicos-imagens"; // seu bucket no Supabase Storage

// STYLES
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .admin-root {
    min-height: 100vh;
    background: linear-gradient(135deg, #f8d7e8 0%, #fce4ec 40%, #f3e5f5 100%);
    font-family: 'Poppins', sans-serif;
  }

  .topbar {
    background: rgba(255,255,255,0.85);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(233,30,140,0.12);
    padding: 0 24px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .topbar-brand { display: flex; align-items: center; gap: 12px; }
  .topbar-avatar {
    width: 40px; height: 40px;
    background: linear-gradient(135deg, #f48fb1, #e91e8c);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    color: #fff; font-weight: 700; font-size: 1rem;
  }
  .topbar-name { font-weight: 600; color: #6a1b4d; font-size: 0.95rem; }
  .topbar-role { font-size: 0.72rem; color: #e91e8c; }
  .topbar-title { font-weight: 700; color: #6a1b4d; font-size: 1.1rem; letter-spacing: .5px; }

  .admin-main {
    max-width: 760px;
    margin: 0 auto;
    padding: 32px 16px 64px;
  }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin-bottom: 28px;
  }
  .stat-card {
    background: rgba(255,255,255,0.9);
    border-radius: 16px;
    padding: 18px 16px;
    text-align: center;
    box-shadow: 0 2px 16px rgba(200,100,150,0.1);
  }
  .stat-icon { font-size: 1.6rem; margin-bottom: 6px; }
  .stat-val { font-size: 1.5rem; font-weight: 700; color: #6a1b4d; }
  .stat-label { font-size: 0.72rem; color: #999; margin-top: 2px; }

  .form-card {
    background: rgba(255,255,255,0.95);
    border-radius: 24px;
    padding: 36px 32px;
    box-shadow: 0 8px 40px rgba(200,100,150,0.13);
  }
  .form-card h2 {
    color: #6a1b4d;
    font-size: 1.25rem;
    margin-bottom: 6px;
    font-weight: 700;
  }
  .form-card .subtitle {
    color: #aaa;
    font-size: 0.83rem;
    margin-bottom: 28px;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group.full { grid-column: 1 / -1; }

  label {
    font-size: 0.8rem;
    font-weight: 600;
    color: #6a1b4d;
    letter-spacing: .3px;
  }

  input[type="text"],
  input[type="number"],
  textarea {
    padding: 12px 16px;
    border: 1.5px solid #f0c4d8;
    border-radius: 12px;
    font-family: 'Poppins', sans-serif;
    font-size: 0.88rem;
    color: #444;
    background: #fdf6f9;
    transition: border-color .2s, box-shadow .2s;
    outline: none;
    resize: none;
  }
  input:focus, textarea:focus {
    border-color: #e91e8c;
    box-shadow: 0 0 0 3px rgba(233,30,140,0.1);
    background: #fff;
  }
  textarea { height: 100px; }

  .upload-zone {
    border: 2px dashed #f0c4d8;
    border-radius: 14px;
    padding: 28px 16px;
    text-align: center;
    cursor: pointer;
    background: #fdf6f9;
    transition: all .2s;
    position: relative;
  }
  .upload-zone:hover, .upload-zone.drag { border-color: #e91e8c; background: #fff0f6; }
  .upload-zone input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
  .upload-icon { font-size: 2rem; margin-bottom: 8px; }
  .upload-zone p { font-size: 0.82rem; color: #aaa; }
  .upload-zone strong { color: #e91e8c; }
  .preview-img {
    width: 100%; max-height: 180px;
    object-fit: cover;
    border-radius: 10px;
    margin-top: 12px;
  }

  .btn-submit {
    width: 100%;
    padding: 15px;
    margin-top: 24px;
    background: linear-gradient(135deg, #f06292, #e91e8c, #c2185b);
    color: #fff;
    border: none;
    border-radius: 50px;
    font-family: 'Poppins', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: opacity .2s, transform .1s;
    letter-spacing: .5px;
  }
  .btn-submit:hover:not(:disabled) { opacity: .9; transform: translateY(-1px); }
  .btn-submit:disabled { opacity: .6; cursor: not-allowed; transform: none; }

  .toast {
    position: fixed;
    bottom: 28px; left: 50%; transform: translateX(-50%);
    padding: 14px 28px;
    border-radius: 50px;
    font-size: 0.88rem;
    font-weight: 500;
    color: #fff;
    z-index: 999;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    animation: fadeUp .3s ease;
  }
  .toast.success { background: linear-gradient(135deg, #66bb6a, #43a047); }
  .toast.error   { background: linear-gradient(135deg, #ef5350, #c62828); }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateX(-50%) translateY(12px); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0); }
  }

  .services-section { margin-top: 36px; }
  .services-section h3 { color: #6a1b4d; font-size: 1rem; font-weight: 700; margin-bottom: 14px; }
  .service-list { display: flex; flex-direction: column; gap: 10px; }
  .service-item {
    background: rgba(255,255,255,0.9);
    border-radius: 14px;
    padding: 14px 18px;
    display: flex; align-items: center; gap: 14px;
    box-shadow: 0 2px 12px rgba(200,100,150,0.08);
  }
  .service-thumb {
    width: 52px; height: 52px;
    border-radius: 10px;
    object-fit: cover;
    background: #f0c4d8;
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.4rem;
  }
  .service-info { flex: 1; min-width: 0; }
  .service-name { font-weight: 600; color: #6a1b4d; font-size: 0.9rem; }
  .service-price { color: #e91e8c; font-size: 0.82rem; font-weight: 500; }
  .service-desc { color: #aaa; font-size: 0.76rem; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .btn-del {
    background: none; border: none; color: #f06292; cursor: pointer;
    font-size: 1.1rem; padding: 4px; transition: color .2s;
  }
  .btn-del:hover { color: #c2185b; }

  @media (max-width: 520px) {
    .form-grid { grid-template-columns: 1fr; }
    .form-card { padding: 24px 18px; }
    .stats-row { grid-template-columns: 1fr 1fr; }
    .stats-row .stat-card:last-child { grid-column: 1 / -1; }
    .topbar-title { display: none; }
  }
`;

type ServiceRow = {
  id: string;
  name: string;
  price: number;
  descricao: string | null;
  horario: string | null;
  img_url: string | null;
  created_at: string;
};

export default function App() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [form, setForm] = useState({ name: "", price: "", desc: "", horario: "" });

  const [imgFile, setImgFile] = useState<File | null>(null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [drag, setDrag] = useState(false);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadServices = async () => {
    const { data, error } = await supabase
      .from("servicos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      showToast("Erro ao carregar serviços (RLS/Policies).", "error");
      return;
    }

    setServices((data as ServiceRow[]) ?? []);
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleImg = (file?: File) => {
    if (!file) return;
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.price) {
      showToast("Preencha nome e preço!", "error");
      return;
    }

    try {
      setLoading(true);

      // 1) Upload imagem (opcional)
      let imgUrl: string | null = null;

      if (imgFile) {
        const ext = imgFile.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const filePath = `servicos/${fileName}`;

        const { error: upErr } = await supabase.storage.from(BUCKET).upload(filePath, imgFile, { upsert: false });

        if (upErr) {
          console.error(upErr);
          showToast("Erro ao enviar imagem (Storage policy).", "error");
          return;
        }

        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
        imgUrl = pub.publicUrl;
      }

      // 2) Inserir no banco
      const priceNumber = Number(form.price);

      const { error: insErr } = await supabase.from("servicos").insert([
        {
          name: form.name,
          price: isNaN(priceNumber) ? 0 : priceNumber,
          descricao: form.desc || null,
          horario: form.horario || null,
          img_url: imgUrl,
        },
      ]);

      if (insErr) {
        console.error(insErr);
        showToast("Erro ao salvar no banco (RLS policy).", "error");
        return;
      }

      await loadServices();
      setForm({ name: "", price: "", desc: "", horario: "" });
      setImgFile(null);
      setImgPreview(null);

      showToast("✨ Serviço cadastrado com sucesso!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("servicos").delete().eq("id", id);
    if (error) {
      console.error(error);
      showToast("Erro ao deletar (RLS policy).", "error");
      return;
    }

    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast("Serviço removido.", "error");
  };

  const totalComFoto = services.filter((s) => !!s.img_url).length;

  return (
    <>
      <style>{css}</style>
      <div className="admin-root">
        <header className="topbar">
          <div className="topbar-brand">
            <div className="topbar-avatar">S</div>
            <div>
              <div className="topbar-name">Simane Rocha</div>
              <div className="topbar-role">Administradora</div>
            </div>
          </div>

          <span className="topbar-title">✦ Painel Admin</span>

          <button className="btn-del" onClick={() => showToast("Demo local (sem login).", "success")}>
            Sair
          </button>
        </header>

        <main className="admin-main">
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon">💅</div>
              <div className="stat-val">{services.length}</div>
              <div className="stat-label">Serviços</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📸</div>
              <div className="stat-val">{totalComFoto}</div>
              <div className="stat-label">Com Foto</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🌸</div>
              <div className="stat-val">Ativo</div>
              <div className="stat-label">Status</div>
            </div>
          </div>

          <div className="form-card">
            <h2>Cadastrar Novo Serviço</h2>
            <p className="subtitle">Preencha os dados e adicione uma foto para o portfólio</p>

            <div className="form-grid">
              <div className="form-group">
                <label>Nome do Serviço *</label>
                <input
                  type="text"
                  placeholder="Ex: Manicure Gel"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Preço (R$) *</label>
                <input
                  type="number"
                  placeholder="Ex: 65.00"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>

              <div className="form-group full">
                <label>Descrição</label>
                <textarea
                  placeholder="Descreva o serviço, técnicas utilizadas, duração..."
                  value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                />
              </div>

              <div className="form-group full">
                <label>Duração / Horário</label>
                <input
                  type="text"
                  placeholder="Ex: 45 min"
                  value={form.horario}
                  onChange={(e) => setForm({ ...form, horario: e.target.value })}
                />
              </div>

              <div className="form-group full">
                <label>Foto do Serviço</label>
                <div
                  className={`upload-zone ${drag ? "drag" : ""}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDrag(true);
                  }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDrag(false);
                    handleImg(e.dataTransfer.files?.[0]);
                  }}
                >
                  <input type="file" accept="image/*" onChange={(e) => handleImg(e.target.files?.[0] || undefined)} />

                  {!imgPreview ? (
                    <>
                      <div className="upload-icon">🌸</div>
                      <p>
                        <strong>Clique ou arraste</strong> uma imagem aqui
                      </p>
                      <p>PNG, JPG, WEBP · Máx 5MB</p>
                    </>
                  ) : (
                    <img src={imgPreview} alt="preview" className="preview-img" />
                  )}
                </div>
              </div>
            </div>

            <button className="btn-submit" onClick={handleSubmit} disabled={loading}>
              {loading ? "⏳ Salvando..." : "✦ Cadastrar Serviço"}
            </button>
          </div>

          {services.length > 0 && (
            <div className="services-section">
              <h3>Serviços Cadastrados ({services.length})</h3>
              <div className="service-list">
                {services.map((s) => (
                  <div className="service-item" key={s.id}>
                    {s.img_url ? <img src={s.img_url} alt={s.name} className="service-thumb" /> : <div className="service-thumb">💅</div>}

                    <div className="service-info">
                      <div className="service-name">{s.name}</div>
                      <div className="service-price">R$ {Number(s.price).toFixed(2)}</div>
                      {(s.descricao || s.horario) && (
                        <div className="service-desc">
                          {s.descricao ? s.descricao : ""}
                          {s.descricao && s.horario ? " • " : ""}
                          {s.horario ? s.horario : ""}
                        </div>
                      )}
                    </div>

                    <button className="btn-del" onClick={() => handleDelete(s.id)} title="Remover">
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
      </div>
    </>
  );
}