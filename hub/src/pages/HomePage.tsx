import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTools } from '@/hooks/useTools';
import { useFavorites } from '@/hooks/useFavorites';
import { useRecentTools } from '@/hooks/useRecentTools';
import { ToolCard } from '@/components/ToolCard';
import { ServiceRow } from '@/components/ServiceRow';
import { SearchBar } from '@/components/SearchBar';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { HubIcon, categoryIcon } from '@/components/HubIcon';
import { api, type PopularTool } from '@/api/client';
import type { Tool } from '@chaotools/types';

export function HomePage() {
  const navigate = useNavigate();
  const { tools, loading, error, refresh, categories, getToolsByCategory } = useTools();
  const { savedIds, toggleSave } = useFavorites();
  const { recentTools } = useRecentTools(tools);
  const [search, setSearch] = useState('');
  const [popularItems, setPopularItems] = useState<PopularTool[]>([]);

  useEffect(() => {
    api.getPopularTools(6).then(setPopularItems).catch(() => {});
  }, []);

  const popularTools = useMemo(() => {
    const ranked = popularItems.map((item) => tools.find((tool) => tool.id === item.id)).filter((tool): tool is Tool => !!tool);
    return (ranked.length ? ranked : tools).slice(0, 6);
  }, [popularItems, tools]);
  const featuredIds = useMemo(() => new Set(popularTools.map((tool) => tool.id)), [popularTools]);
  const savedTools = useMemo(() => tools.filter((tool) => savedIds.includes(tool.id)).slice(0, 6), [savedIds, tools]);
  const aiTools = useMemo(() => getToolsByCategory('ai'), [getToolsByCategory]);
  const visibleCategories = useMemo(() => categories.filter((category) => category.id !== 'ai'), [categories]);

  const submitSearch = () => {
    const query = search.trim();
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : '/explore');
  };
  const renderCard = (tool: Tool) => <ToolCard key={tool.id} tool={tool}
    categoryName={categories.find((category) => category.id === tool.categories[0])?.name}
    isSaved={savedIds.includes(tool.id)} onToggleSave={toggleSave} />;

  return (
    <div className="home-page">
      <section className="home-intro">
        <div className="container home-intro__inner">
          <div className="home-hero">
            <div className="home-hero__copy">
              <p className="eyebrow home-hero__eyebrow"><span /> CHAOTOOLS / PERSONAL TOOLKIT</p>
              <h1>你的工具，<br />你做主<span className="home-hero__accent">。</span></h1>
              <p className="home-intro__subtitle">开发、AI、媒体和生活效率工具，随时打开，随手使用。</p>
              <SearchBar value={search} onChange={setSearch} onSubmit={submitSearch} placeholder="试试 JSON、字幕、记账…" />
              <div className="home-hero__bottom">
                <Link to="/explore" className="home-hero__all">浏览全部工具 <HubIcon name="arrow" width={16} height={16}/></Link>
                {!loading && !error && <span className="home-hero__stat">{tools.length} 个工具 · {categories.length} 个分类</span>}
              </div>
            </div>
            <div className="home-directory">
              <div className="home-directory__head">
                <div><p className="eyebrow">TOOL DIRECTORY</p><h2>按需求快速找到工具</h2></div>
                <HubIcon name="grid" width={23} height={23}/>
              </div>
              <div className="home-directory__list">
                {categories.map((category) => (
                  <Link key={category.id} to={`/explore?category=${encodeURIComponent(category.id)}`} className="home-directory__row" data-category={category.id}>
                    <span className="home-directory__icon"><HubIcon name={categoryIcon(category.id)} width={23} height={23}/></span>
                    <span className="home-directory__copy"><strong>{category.name}</strong><small>{category.description}</small></span>
                    <span className="home-directory__count">{getToolsByCategory(category.id).length}</span>
                    <HubIcon name="arrow" width={16} height={16}/>
                  </Link>
                ))}
                {loading && <p className="home-directory__note">正在加载工具目录…</p>}
                {error && <p className="home-directory__note">暂时无法加载目录</p>}
                {!loading && !error && categories.length === 0 && <p className="home-directory__note">暂无分类，试试全部工具。</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="container home-loading"><LoadingSpinner size="lg" /></div>
      ) : error ? (
        <section className="container"><div className="tool-grid__error card text-center" role="alert">
          <h2>工具目录加载失败</h2><p className="text-muted">{error}</p>
          <button className="btn btn-primary" onClick={refresh}>重新加载</button>
        </div></section>
      ) : (
        <>
          {recentTools.length > 0 && (
            <section className="home-section">
              <div className="container">
                <div className="home-section__header"><div><p className="eyebrow">RECENT</p><h2>最近使用</h2></div></div>
                <div className="grid grid-cols-3">{recentTools.map(renderCard)}</div>
              </div>
            </section>
          )}

          {savedTools.length > 0 && (
            <section className="home-section home-section--quiet">
              <div className="container">
                <div className="home-section__header"><div><p className="eyebrow">SAVED</p><h2>收藏工具</h2></div><Link className="text-link" to="/my-tools">查看全部 <HubIcon name="arrow" width={15} height={15}/></Link></div>
                <div className="grid grid-cols-3">{savedTools.map(renderCard)}</div>
              </div>
            </section>
          )}

          <section className="home-section">
            <div className="container">
              <div className="home-section__header"><div><p className="eyebrow">SELECTED / QUICK START</p><h2>常用工具</h2></div><Link className="text-link" to="/explore">浏览全部 <HubIcon name="arrow" width={15} height={15}/></Link></div>
              <div className="grid grid-cols-3">{popularTools.map(renderCard)}</div>
              {popularTools.length === 0 && <p className="text-muted">暂无工具</p>}
            </div>
          </section>

          {visibleCategories.map((category) => {
            const sectionTools = getToolsByCategory(category.id).filter((tool) => !featuredIds.has(tool.id)).slice(0, 6);
            if (!sectionTools.length) return null;
            return (
              <section className="home-section home-section--quiet" key={category.id}>
                <div className="container">
                  <div className="home-section__header"><div><p className="eyebrow">CATEGORY / {category.id}</p><h2>{category.name}</h2></div><Link className="text-link" to={`/explore?category=${encodeURIComponent(category.id)}`}>查看全部 <HubIcon name="arrow" width={15} height={15}/></Link></div>
                  <div className="grid grid-cols-3">{sectionTools.map(renderCard)}</div>
                </div>
              </section>
            );
          })}

          {aiTools.length > 0 && (
            <section className="home-section">
              <div className="container">
                <div className="home-section__header"><div><p className="eyebrow">AI / SERVICES</p><h2>AI 服务</h2></div><Link className="text-link" to="/explore?category=ai">查看全部 <HubIcon name="arrow" width={15} height={15}/></Link></div>
                <div className="service-list">{aiTools.slice(0, 8).map((tool) => <ServiceRow key={tool.id} tool={tool} isSaved={savedIds.includes(tool.id)} onToggleSave={toggleSave} />)}</div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
