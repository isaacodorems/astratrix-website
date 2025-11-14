# Astratrix Website Implementation Guide

## Quick Start

1. **Create folder structure** as shown above
2. **Copy all code blocks** into respective files
3. **Launch locally**: `npx serve .` or use VS Code Live Server
4. **Deploy for free**: Push to GitHub → Connect to Netlify

## Customization Checklist

### Brand Colors
- Edit `:root` variables in `css/main.css` lines 1-15
- Use [Leonardo Color Tool](https://leonardocolor.io) for WCAG compliance

### Content Updates
- Replace placeholder stats in `index.html` lines 45-48
- Add real case studies in `/case-studies/` folder
- Update contact email in `index.html` line 85

### News Feed Sources
- Edit `RSS_FEEDS` array in `js/news-feed.js` line 8
- Add/remove tech news sources as needed

### Analytics Setup (Optional)
1. **Plausible (Free)**:
   - Sign up at plausible.io
   - Replace `data-domain` in `index.html` line 141
2. **Google Analytics 4**:
   - Add measurement ID to `&lt;head&gt;` section

## Performance Optimization

### Before Launch
- [ ] Run Lighthouse audit (target: 90+ all categories)
- [ ] Test on real mobile device
- [ ] Check all links work
- [ ] Validate HTML with [W3C Validator](https://validator.w3.org)
- [ ] Test with screen reader (NVDA free)

### Core Web Vitals Targets
- LCP &lt; 2.5s
- FID &lt; 100ms
- CLS &lt; 0.1

## Security Checklist

- [ ] Add CSP headers in Netlify: `_headers` file
- [ ] Sanitize all user inputs with DOMPurify
- [ ] Use `rel="noopener noreferrer"` on external links
- [ ] Enable HTTPS only
- [ ] Test with [Mozilla Observatory](https://observatory.mozilla.org/)
- [ ] Remove console.log statements

## Accessibility Checklist

- [ ] All images have `alt` attributes
- [ ] Color contrast ratio 7:1 minimum
- [ ] Keyboard navigation works (Tab, Shift+Tab, Enter)
- [ ] Screen reader announces page changes
- [ ] Focus visible on all interactive elements
- [ ] ARIA labels are accurate

## Next Steps for Growth

1. **Add blog** using same Eleventy setup
2. **Implement PWA** with `manifest.json` and service worker
3. **Connect CRM** (HubSpot free tier) to contact forms
4. **Set up retargeting** pixels (Facebook, LinkedIn)
5. **Create email nurture sequence** in ConvertKit

## Free Tools Used

- **Icons**: Heroicons (MIT)
- **Animations**: AOS (MIT)
- **Analytics**: Plausible (free tier)
- **Hosting**: Netlify (free tier)
- **Forms**: Netlify Forms (free)
- **Images**: Squoosh.app (free)
- **Testing**: Lighthouse (built-in)

## Support

For implementation help:
- Join [Netlify Community](https://community.netlify.com)
- Post issues on GitHub Discussions
- Email: hello@astratrix.com

---

**Total Cost**: $0/month (scales to $19/month at 100K visitors)
**Setup Time**: 2-3 hours
**Maintenance**: 1 hour/month