# Monte Carlo π Estimation — Live Simulation

![Monte Carlo π Estimation — Interactive Lab Simulation Preview](./assets/preview.jpg)

An interactive HTML5 Canvas simulation estimating **π** using uniform random sampling inside a unit square and its inscribed circle.

## Statistical Concept
Since the ratio of the circle's area to the square's area is $\pi / 4$:

$$\hat{\pi} = 4 \times \frac{N_{\text{inside}}}{N_{\text{total}}}$$

By the **Law of Large Numbers**, the absolute error $|\hat{\pi} - \pi|$ shrinks on average at rate $\mathcal{O}(1/\sqrt{N})$.

## Interactive Features
- Live **Sampling Rate** slider (`1` – `40` darts/frame)
- **+500 Darts** burst button to accelerate convergence
- **Cursor scatter repulsion**, **Pause / Resume / Reset**, and **Day / Night** toggle
- Live readout for **$\hat{\pi}$**, **Absolute Error**, and **Sample Count ($N$)**

## Run Locally
Open `index.html` directly in any browser — zero dependencies required.

## Author
**Hasib Al Tawha** — Statistics & Data Science
