# ByteSize: How LLMs work

Short, visual lessons that explain how large language models work, written for
junior engineers. Each lesson pairs an everyday analogy ("From the teacher")
with the production reality ("From the engineer"), and has at least one
interactive lab.

Module 1 (published) covers the school maths that lets a model learn:

| Lesson | Topic | Labs |
| --- | --- | --- |
| `01-slope.html` | Derivatives as rise over run, partial derivatives, the gradient | Drag a point on a curve, shrink the nudge, roll downhill |
| `02-gradient-descent.html` | Neuron, loss, gradient descent, learning rate, gradient flow and Euler's method | One-neuron calculator; train on a live loss landscape |
| `03-backpropagation.html` | Chain rule, backpropagation, dead ReLU, vanishing gradients | Step-through forward/backward pass; gradient check |

Modules 2 to 7 (tokens, embeddings, attention, the transformer, training at
scale, inference) are listed on the course index as planned and not linked.

Progress is stored under the `bytesize-llm` key.

## Files

- `lessons.js`: lesson list and storage key, as in every course.
- `bytesize.css`: lab, illustration and two-voice callout styles. Builds on `../style.css` tokens, so light and dark themes both work.
- `bytesize.js`: the labs, each mounted on an element with `data-bs="slope|neuron|trainer|backprop|map"`. No dependencies. Each lab host also holds a `.no-js` paragraph with the same numbers, so the lesson reads without JavaScript. Animations stop for `prefers-reduced-motion`.

The numbers in the lessons were checked: the gradient-descent snippet converges
to w = 1.94, b = 1.18; the stability limit (0.085) is 2 divided by the largest
eigenvalue of the loss Hessian; the PyTorch snippet in lesson 3 prints the
gradients shown in the lab.

## Moving into an AI area later

The folder is self-contained and uses only relative links to `../style.css` and
`../course.js`. To nest it under another area (for example
`AIPlatformEngineering/bytesize/`), move the folder, change those two paths to
`../../`, and add `up` to `COURSE` in `lessons.js`:

```js
up: { href: "../index.html", label: "↖ AI platform engineering" }
```

Keep `key` unchanged so learners keep their progress.

## Adding a module

Add lessons to the `lessons` array (blurbs start with the module name), move the
module's card on `index.html` from "Coming next" into the published list, and
add any new lab as a function registered in the `LABS` map at the bottom of
`bytesize.js`.
