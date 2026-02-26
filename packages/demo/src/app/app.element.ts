import './app.element.scss';
import {build, Poolable, getAllPoolStats} from '@stain-win/objPool';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {Dummy} from '../../../obj-pool/src/lib/test/dummy';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {Grumpy} from '../../../obj-pool/src/lib/test/grumpy';

export class AppElement extends HTMLElement {
    public static observedAttributes = [];

    private poolDummy: Poolable<Dummy>;
    private poolGrumpy: Poolable<Grumpy>;
    private allocatedObjects: Dummy[] = [];
    private allocatedGrumpy: Grumpy[] = [];
    private statsInterval?: number;

    constructor() {
        super();

        // Create pools with different configurations
        this.poolDummy = build(Dummy, 20, (dummy: Dummy) => {
            dummy.reset();
            return dummy;
        }, 100); // Max size of 100

        this.poolGrumpy = build(Grumpy, 10);
    }

    connectedCallback() {
        this.render();
        this.attachEventListeners();
        this.startStatsMonitoring();
    }

    disconnectedCallback() {
        if (this.statsInterval) {
            clearInterval(this.statsInterval);
        }
    }

    private render() {
        this.innerHTML = `
            <div class="wrapper">
                <div class="container">
                    <header id="welcome">
                        <h1>
                            <span>🎱 Object Pool</span>
                            Interactive Demo
                        </h1>
                        <p class="subtitle">
                            Explore high-performance object pooling with real-time statistics
                        </p>
                    </header>

                    <!-- Educational Introduction -->
                    <section class="intro-section">
                        <div class="intro-card">
                            <h2>💡 What is Object Pooling?</h2>
                            <p>
                                Object pooling is a performance optimization technique where instead of creating
                                and destroying objects repeatedly, we <strong>reuse objects from a pool</strong>.
                                This reduces garbage collection pressure and improves application performance.
                            </p>
                            <div class="comparison-grid">
                                <div class="comparison-item">
                                    <div class="comparison-header bad">❌ Without Pooling</div>
                                    <pre><code>for (let i = 0; i &lt; 10000; i++) {
  const obj = new MyObject();
  obj.doWork();
  // obj becomes garbage 💨
}</code></pre>
                                    <p class="comparison-note">Creates 10,000 objects → 10,000 garbage collections!</p>
                                </div>
                                <div class="comparison-item">
                                    <div class="comparison-header good">✅ With Pooling</div>
                                    <pre><code>const pool = build(MyObject, 10);
for (let i = 0; i &lt; 10000; i++) {
  const obj = pool.allocate();
  obj.doWork();
  pool.release(obj); // ♻️ reused
}</code></pre>
                                    <p class="comparison-note">Reuses 10 objects → Near-zero garbage collections!</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <!-- Feature Showcase -->
                    <section class="feature-grid">
                        <div class="feature-card">
                            <div class="feature-icon">⚡</div>
                            <h3>High Performance</h3>
                            <p>15-20% faster than new object creation</p>
                            <small class="feature-detail">Eliminates allocation overhead</small>
                        </div>
                        <div class="feature-card">
                            <div class="feature-icon">📊</div>
                            <h3>Real-time Stats</h3>
                            <p>Monitor pool usage and efficiency</p>
                            <small class="feature-detail">Track allocations & releases</small>
                        </div>
                        <div class="feature-card">
                            <div class="feature-icon">🔒</div>
                            <h3>Type Safe</h3>
                            <p>100% TypeScript with generics</p>
                            <small class="feature-detail">Full IntelliSense support</small>
                        </div>
                        <div class="feature-card">
                            <div class="feature-icon">🎯</div>
                            <h3>Smart Growth</h3>
                            <p>Automatic pool sizing & shrinking</p>
                            <small class="feature-detail">Adapts to your workload</small>
                        </div>
                    </section>

                    <!-- Interactive Controls -->
                    <section class="controls-section">
                        <h2>🎮 Interactive Pool Operations</h2>
                        <p class="section-description">
                            Try different operations to see how object pooling works in real-time.
                            Watch the statistics update as you allocate and release objects!
                        </p>

                        <div class="control-group">
                            <div class="control-panel">
                                <h3>🔵 Dummy Pool <span class="pool-tag">Complex Objects</span></h3>
                                <p class="control-description">
                                    Dummy objects have multiple properties and arrays. Perfect for demonstrating
                                    performance benefits with heavier objects.
                                </p>
                                <div class="button-group">
                                    <button id="allocate-1" class="btn btn-primary" title="Allocate a single object">
                                        Allocate 1
                                    </button>
                                    <button id="allocate-10" class="btn btn-primary" title="Allocate 10 objects at once">
                                        Allocate 10
                                    </button>
                                    <button id="allocate-100" class="btn btn-primary" title="Allocate 100 objects - watch pool grow!">
                                        Allocate 100
                                    </button>
                                </div>
                                <div class="button-group">
                                    <button id="release-all" class="btn btn-secondary" title="Return all objects to the pool">
                                        Release All
                                    </button>
                                    <button id="release-half" class="btn btn-secondary" title="Return half of allocated objects">
                                        Release Half
                                    </button>
                                </div>
                            </div>

                            <div class="control-panel">
                                <h3>🟢 Grumpy Pool <span class="pool-tag">Simple Objects</span></h3>
                                <p class="control-description">
                                    Grumpy objects are lightweight with minimal state. Demonstrates that pooling
                                    works for any object type.
                                </p>
                                <div class="button-group">
                                    <button id="allocate-grumpy-5" class="btn btn-primary" title="Allocate 5 Grumpy objects">
                                        Allocate 5
                                    </button>
                                    <button id="allocate-grumpy-20" class="btn btn-primary" title="Allocate 20 Grumpy objects">
                                        Allocate 20
                                    </button>
                                </div>
                                <div class="button-group">
                                    <button id="release-grumpy" class="btn btn-secondary" title="Return all Grumpy objects">
                                        Release All
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="control-panel">
                            <h3>⚙️ Pool Management</h3>
                            <p class="control-description">
                                Manually control pool size. <strong>Reserve</strong> pre-allocates objects for better performance.
                                <strong>Shrink</strong> reduces pool size to free memory after peak usage.
                            </p>
                            <div class="button-group">
                                <button id="reserve-50" class="btn btn-info" title="Pre-allocate 50 objects for fast access">
                                    📦 Reserve 50 Objects
                                </button>
                                <button id="shrink-pool" class="btn btn-info" title="Reduce pool to 10 free objects">
                                    🗜️ Shrink to 10
                                </button>
                            </div>
                            <div class="button-group">
                                <button id="benchmark" class="btn btn-warning" title="Compare pooled vs. non-pooled performance">
                                    🏁 Run Performance Benchmark
                                </button>
                            </div>
                        </div>

                        <div class="status-display">
                            <div class="status-grid">
                                <div class="status-item">
                                    <span class="status-label">Dummy Objects Allocated:</span>
                                    <span id="allocated-count" class="status-value">0</span>
                                </div>
                                <div class="status-item">
                                    <span class="status-label">Grumpy Objects Allocated:</span>
                                    <span id="grumpy-count" class="status-value">0</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <!-- Statistics Display -->
                    <section class="stats-section">
                        <h2>📊 Pool Statistics</h2>
                        <p class="section-description">
                            Monitor pool health in real-time. <strong>Available</strong> objects are ready for immediate use.
                            <strong>In Use</strong> objects are currently allocated. <strong>Capacity</strong> is the total pool size.
                        </p>
                        <div id="stats-container" class="stats-grid">
                            <!-- Stats will be injected here -->
                        </div>
                        <div class="stats-legend">
                            <h4>📖 Understanding the Metrics</h4>
                            <ul>
                                <li><strong>Available:</strong> Free objects ready to allocate (green is good!)</li>
                                <li><strong>In Use:</strong> Objects currently allocated to your application</li>
                                <li><strong>Capacity:</strong> Total objects in the pool (Available + In Use)</li>
                                <li><strong>Max Size:</strong> Pool won't grow beyond this limit</li>
                                <li><strong>Utilization:</strong> Percentage of pool currently in use</li>
                                <li><strong>Total Allocations:</strong> Lifetime count of all allocations</li>
                                <li><strong>Total Releases:</strong> Lifetime count of all releases</li>
                            </ul>
                        </div>
                    </section>

                    <!-- Benchmark Results -->
                    <section class="benchmark-section" id="benchmark-section" style="display: none;">
                        <h2>🏁 Benchmark Results</h2>
                        <p class="section-description">
                            This benchmark creates 10,000 objects in a loop. The pooled version reuses objects,
                            while the non-pooled version creates new objects each time (creating garbage).
                        </p>
                        <div id="benchmark-results" class="benchmark-results">
                            <!-- Results will be injected here -->
                        </div>
                        <div class="benchmark-explanation">
                            <h4>💡 Why Pooling Wins</h4>
                            <p>
                                The performance gain comes from <strong>avoiding object allocation overhead</strong> and
                                <strong>reducing garbage collection pressure</strong>. In longer-running applications,
                                the non-pooled version will experience GC pauses that the pooled version avoids.
                            </p>
                        </div>
                    </section>

                    <!-- Code Examples -->
                    <section class="examples-section">
                        <h2>💻 Code Examples</h2>
                        <p class="section-description">
                            Learn how to use object pooling in your projects with these copy-paste ready examples.
                        </p>

                        <div class="example-card">
                            <h3>1️⃣ Basic Usage</h3>
                            <p class="example-description">
                                Create a pool with a recycler function that resets object state before reuse.
                            </p>
                            <pre><code>import { build } from '@stain-win/obj-pool';

// Create a pool with 20 pre-allocated objects
const pool = build(MyClass, 20, (obj) => {
    obj.reset(); // Clean up object state
    return obj;
});

// Allocate an object from the pool
const obj = pool.allocate();

// Use the object
obj.doSomething();

// Return to pool when done (IMPORTANT!)
pool.release(obj);</code></pre>
                        </div>

                        <div class="example-card">
                            <h3>2️⃣ Monitoring & Statistics</h3>
                            <p class="example-description">
                                Track pool health and optimize based on usage patterns.
                            </p>
                            <pre><code>// Get detailed pool statistics
const stats = pool.getStats();
console.log(\`Pool utilization: \${stats.inUse}/\${stats.capacity}\`);

// Monitor all pools in your application
const allStats = getAllPoolStats();
allStats.forEach(({ name, stats }) => {
    if (stats.inUse / stats.capacity &gt; 0.8) {
        console.warn(\`\${name} pool is 80% utilized!\`);
    }
});</code></pre>
                        </div>

                        <div class="example-card">
                            <h3>3️⃣ Advanced Features</h3>
                            <p class="example-description">
                                Control pool size limits, shrink after peak usage, and use batch operations.
                            </p>
                            <pre><code>// Create pool with maximum size limit
const pool = build(MyClass, 20, recycler, 100); // Won't grow beyond 100

// Pre-allocate objects for performance
pool.reserve(50);

// Shrink pool after peak usage to free memory
pool.shrink(20);

// Batch operations for efficiency
const objects = [obj1, obj2, obj3];
pool.release(objects); // Release all at once</code></pre>
                        </div>

                        <div class="example-card">
                            <h3>4️⃣ Real-World Use Cases</h3>
                            <p class="example-description">
                                Common scenarios where object pooling provides significant benefits.
                            </p>
                            <pre><code>// Game Development - Particle Systems
const particlePool = build(Particle, 1000, (p) => p.reset());
function spawnParticles(count) {
    for (let i = 0; i &lt; count; i++) {
        const particle = particlePool.allocate();
        particle.emit();
        setTimeout(() => particlePool.release(particle), 2000);
    }
}

// Network Applications - Request/Response Objects
const requestPool = build(Request, 50, (r) => r.clear());
server.on('request', (data) => {
    const req = requestPool.allocate();
    req.process(data);
    req.send().then(() => requestPool.release(req));
});</code></pre>
                        </div>
                    </section>

                    <!-- Best Practices -->
                    <section class="best-practices-section">
                        <h2>✅ Best Practices</h2>
                        <div class="practice-grid">
                            <div class="practice-card do">
                                <h4>✅ DO</h4>
                                <ul>
                                    <li>Always call <code>release()</code> when done with objects</li>
                                    <li>Set appropriate initial pool size based on expected usage</li>
                                    <li>Use recycler functions to clean object state</li>
                                    <li>Set max size limits to prevent unbounded growth</li>
                                    <li>Monitor pool statistics in production</li>
                                    <li>Pool objects that are created/destroyed frequently</li>
                                </ul>
                            </div>
                            <div class="practice-card dont">
                                <h4>❌ DON'T</h4>
                                <ul>
                                    <li>Don't retain references after calling <code>release()</code></li>
                                    <li>Don't pool lightweight objects (strings, numbers)</li>
                                    <li>Don't forget to implement recycler for stateful objects</li>
                                    <li>Don't set pool size too small (causes frequent growth)</li>
                                    <li>Don't set pool size too large (wastes memory)</li>
                                    <li>Don't release objects from outside the pool</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <footer class="footer">
                        <p>
                            <strong>@stain-win/obj-pool</strong> - High-performance object pooling for JavaScript & TypeScript
                        </p>
                        <p class="footer-links">
                            <a href="https://github.com/stain-win/obj-pool" target="_blank">📖 Documentation</a>
                            <span>•</span>
                            <a href="https://github.com/stain-win/obj-pool" target="_blank">🐙 GitHub</a>
                            <span>•</span>
                            <a href="https://www.npmjs.com/package/@stain-win/obj-pool" target="_blank">📦 NPM</a>
                        </p>
                    </footer>
                </div>
            </div>
        `;
    }

    private attachEventListeners() {
        // Dummy pool allocation buttons
        this.querySelector('#allocate-1')?.addEventListener('click', () => this.allocateObjects(1));
        this.querySelector('#allocate-10')?.addEventListener('click', () => this.allocateObjects(10));
        this.querySelector('#allocate-100')?.addEventListener('click', () => this.allocateObjects(100));

        // Dummy pool release buttons
        this.querySelector('#release-all')?.addEventListener('click', () => this.releaseObjects('all'));
        this.querySelector('#release-half')?.addEventListener('click', () => this.releaseObjects('half'));

        // Grumpy pool buttons
        this.querySelector('#allocate-grumpy-5')?.addEventListener('click', () => this.allocateGrumpy(5));
        this.querySelector('#allocate-grumpy-20')?.addEventListener('click', () => this.allocateGrumpy(20));
        this.querySelector('#release-grumpy')?.addEventListener('click', () => this.releaseGrumpy());

        // Management buttons
        this.querySelector('#reserve-50')?.addEventListener('click', () => this.reserveObjects(50));
        this.querySelector('#shrink-pool')?.addEventListener('click', () => this.shrinkPool(10));

        // Benchmark button
        this.querySelector('#benchmark')?.addEventListener('click', () => this.runBenchmark());
    }

    private allocateObjects(count: number) {
        const start = performance.now();

        for (let i = 0; i < count; i++) {
            const obj = this.poolDummy.allocate();
            obj.setChangeMe(Math.random() * 100);
            this.allocatedObjects.push(obj);
        }

        const duration = performance.now() - start;
        this.updateAllocatedCount();
        this.showNotification(`Allocated ${count} objects in ${duration.toFixed(2)}ms`, 'success');
        this.updateStats();
    }

    private releaseObjects(mode: 'all' | 'half') {
        const count = mode === 'all'
            ? this.allocatedObjects.length
            : Math.floor(this.allocatedObjects.length / 2);

        if (count === 0) {
            this.showNotification('No objects to release', 'info');
            return;
        }

        const toRelease = this.allocatedObjects.splice(0, count);
        this.poolDummy.release(toRelease);

        this.updateAllocatedCount();
        this.showNotification(`Released ${count} objects`, 'success');
        this.updateStats();
    }

    private allocateGrumpy(count: number) {
        const start = performance.now();

        for (let i = 0; i < count; i++) {
            const obj = this.poolGrumpy.allocate();
            this.allocatedGrumpy.push(obj);
        }

        const duration = performance.now() - start;
        this.updateGrumpyCount();
        this.showNotification(`Allocated ${count} Grumpy objects in ${duration.toFixed(2)}ms`, 'success');
        this.updateStats();
    }

    private releaseGrumpy() {
        const count = this.allocatedGrumpy.length;

        if (count === 0) {
            this.showNotification('No Grumpy objects to release', 'info');
            return;
        }

        this.poolGrumpy.release(this.allocatedGrumpy);
        this.allocatedGrumpy = [];

        this.updateGrumpyCount();
        this.showNotification(`Released ${count} Grumpy objects`, 'success');
        this.updateStats();
    }

    private reserveObjects(count: number) {
        this.poolDummy.reserve(count);
        this.showNotification(`Reserved ${count} objects`, 'info');
        this.updateStats();
    }

    private shrinkPool(targetSize: number) {
        this.poolDummy.shrink(targetSize);
        this.showNotification(`Pool shrunk to ${targetSize} free objects`, 'info');
        this.updateStats();
    }

    private runBenchmark() {
        const btn = this.querySelector('#benchmark') as HTMLButtonElement;
        btn.disabled = true;
        btn.textContent = '⏳ Running...';

        setTimeout(() => {
            const iterations = 10000;

            // Benchmark WITH POOL - realistic allocation/release cycle
            const poolStart = performance.now();
            for (let i = 0; i < iterations; i++) {
                const obj = this.poolDummy.allocate();
                obj.setChangeMe(i);
                obj.setDummyPrealloc(i % 50);
                // Immediately release - simulates real-world usage
                this.poolDummy.release(obj);
            }
            const poolDuration = performance.now() - poolStart;

            // Benchmark WITHOUT POOL - same operations
            const nopoolStart = performance.now();
            for (let i = 0; i < iterations; i++) {
                const obj = new Dummy();
                obj.setChangeMe(i);
                obj.setDummyPrealloc(i % 50);
                // Object becomes garbage - GC will clean it up later
            }
            const nopoolDuration = performance.now() - nopoolStart;

            const improvement = ((nopoolDuration - poolDuration) / nopoolDuration * 100).toFixed(1);

            this.displayBenchmarkResults({
                iterations,
                poolDuration,
                nopoolDuration,
                improvement
            });

            btn.disabled = false;
            btn.textContent = '🏁 Run Benchmark';
            this.showNotification('Benchmark completed!', 'success');
        }, 100);
    }

    private displayBenchmarkResults(results: {
        iterations: number;
        poolDuration: number;
        nopoolDuration: number;
        improvement: string;
    }) {
        const section = this.querySelector('#benchmark-section') as HTMLElement;
        const container = this.querySelector('#benchmark-results') as HTMLElement;

        section.style.display = 'block';
        container.innerHTML = `
            <div class="benchmark-card">
                <h3>With Pool</h3>
                <div class="benchmark-time">${results.poolDuration.toFixed(2)}ms</div>
                <div class="benchmark-label">${results.iterations.toLocaleString()} operations</div>
            </div>
            <div class="benchmark-card">
                <h3>Without Pool</h3>
                <div class="benchmark-time">${results.nopoolDuration.toFixed(2)}ms</div>
                <div class="benchmark-label">${results.iterations.toLocaleString()} operations</div>
            </div>
            <div class="benchmark-card highlight">
                <h3>Performance Gain</h3>
                <div class="benchmark-improvement">${results.improvement}%</div>
                <div class="benchmark-label">faster with pooling</div>
            </div>
        `;
    }

    private startStatsMonitoring() {
        this.updateStats();
        this.statsInterval = window.setInterval(() => {
            this.updateStats();
        }, 1000);
    }

    private updateStats() {
        const allStats = getAllPoolStats();
        const container = this.querySelector('#stats-container');

        if (!container) return;

        // Sort stats by pool name to prevent jumping
        const sortedStats = allStats.sort((a, b) => a.name.localeCompare(b.name));

        // Check if cards already exist
        const existingCards = container.querySelectorAll('.stat-card');

        if (existingCards.length === sortedStats.length) {
            // Update existing cards instead of recreating
            sortedStats.forEach(({ stats }, index) => {
                const card = existingCards[index] as HTMLElement;

                // Update only the values, not the structure
                const values = card.querySelectorAll('.stat-value');
                if (values[0]) values[0].textContent = stats.available.toString();
                if (values[1]) values[1].textContent = stats.inUse.toString();
                if (values[2]) values[2].textContent = stats.capacity.toString();
                if (values[3]) values[3].textContent = stats.maxSize === Infinity ? '∞' : stats.maxSize.toString();

                // Update progress bar
                const progressFill = card.querySelector('.progress-fill') as HTMLElement;
                if (progressFill) {
                    const utilization = (stats.inUse / stats.capacity * 100).toFixed(1);
                    progressFill.style.width = `${utilization}%`;
                }

                const progressLabel = card.querySelector('.progress-label');
                if (progressLabel) {
                    progressLabel.textContent = `${(stats.inUse / stats.capacity * 100).toFixed(1)}% utilized`;
                }

                // Update footer stats
                const footerSmalls = card.querySelectorAll('.stat-footer small');
                if (footerSmalls[0]) footerSmalls[0].textContent = `Total Allocations: ${stats.totalAllocations.toLocaleString()}`;
                if (footerSmalls[1]) footerSmalls[1].textContent = `Total Releases: ${stats.totalReleases.toLocaleString()}`;
            });
        } else {
            // Initial render - create all cards
            container.innerHTML = sortedStats.map(({ name, stats }) => `
                <div class="stat-card" data-pool-name="${name}">
                    <h3>${name} Pool</h3>
                    <div class="stat-row">
                        <span class="stat-label">Available:</span>
                        <span class="stat-value">${stats.available}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">In Use:</span>
                        <span class="stat-value">${stats.inUse}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">Capacity:</span>
                        <span class="stat-value">${stats.capacity}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">Max Size:</span>
                        <span class="stat-value">${stats.maxSize === Infinity ? '∞' : stats.maxSize}</span>
                    </div>
                    <div class="stat-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(stats.inUse / stats.capacity * 100).toFixed(1)}%"></div>
                        </div>
                        <span class="progress-label">${(stats.inUse / stats.capacity * 100).toFixed(1)}% utilized</span>
                    </div>
                    <div class="stat-footer">
                        <small>Total Allocations: ${stats.totalAllocations.toLocaleString()}</small>
                        <small>Total Releases: ${stats.totalReleases.toLocaleString()}</small>
                    </div>
                </div>
            `).join('');
        }
    }

    private updateAllocatedCount() {
        const countEl = this.querySelector('#allocated-count');
        if (countEl) {
            countEl.textContent = this.allocatedObjects.length.toString();
        }
    }

    private updateGrumpyCount() {
        const countEl = this.querySelector('#grumpy-count');
        if (countEl) {
            countEl.textContent = this.allocatedGrumpy.length.toString();
        }
    }

    private showNotification(message: string, type: 'success' | 'info' | 'warning' = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        this.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

customElements.define('app-root', AppElement);
