---
created: 2026-12-18
title: Rows, Columns, and Children
tags:
  - syntax
  - structure
  - preference
aliases:
  - /rows-columns-and-children
---

One of the reasons I like [[What I Do Not Need to Know|Python]] is that it allows me to spend less time thinking about how to write code and more time thinking about the problem I am trying to solve.

Sometimes, however, I would rather write a little more code.

One of my favourite things about [Flutter](https://flutter.dev/) is the way it allows me to describe a user interface.

Suppose I wanted to build a simple music player. I would like to have the album cover on the left, with the title of the song and the name of the artist on the right, one above the other. Below them, I would like to have three buttons to go to the previous song, play the current song, and go to the next song.

In [SwiftUI](https://developer.apple.com/documentation/swiftui/), I could describe the layout as follows.

```swift
VStack {
    HStack {
        Image("album")
        VStack {
            Text("Human Nature")
            Text("Miles Davis")
        }
    }
    HStack {
        Button("Previous") {}
        Button("Play") {}
        Button("Next") {}
    }
}
```

In Flutter, I could describe it as follows.

```dart
Column(
  children: [
    Row(
      children: [
        Image.asset('album.png'),
        Column(
          children: [
            Text('Human Nature'),
            Text('Miles Davis'),
          ],
        ),
      ],
    ),
    Row(
      children: [
        TextButton(
          onPressed: () {},
          child: Text('Previous'),
        ),
        TextButton(
          onPressed: () {},
          child: Text('Play'),
        ),
        TextButton(
          onPressed: () {},
          child: Text('Next'),
        ),
      ],
    ),
  ],
)
```

I much prefer the latter.

I like the way I can have rows and columns within other rows and columns. The entire layout consists of a column containing two rows. The first row contains an image and another column, which in turn contains two pieces of text. The second row contains three buttons.

I find it easy to understand the structure of the interface by looking at the code.

Of course, I could say much the same about the SwiftUI example. `VStack` and `HStack` stand for vertical and horizontal stacks, and the relationships between the elements are also apparent from the indentation.

I wondered how much of my preference had to do with the words `Row` and `Column`.

Suppose Flutter allowed me to describe the first row in the following way.

```dart
Row(
  [
    Image.asset('album.png'),
    Column(
      [
        Text('Human Nature'),
        Text('Miles Davis'),
      ],
    ),
  ],
)
```

I would still prefer to write it this way.

```dart
Row(
  children: [
    Image.asset('album.png'),
    Column(
      children: [
        Text('Human Nature'),
        Text('Miles Davis'),
      ],
    ),
  ],
)
```

It turns out that I want to keep the word `children`.

This makes me think about how I write Python. Consider the following two ways of creating a rectangle.

```python
rectangle = Rectangle(
    100,
    200,
    "blue",
)
```

```python
rectangle = Rectangle(
    width=100,
    height=200,
    color="blue",
)
```

I prefer the second. Without looking at the definition of `Rectangle`, I would have to guess which of the first two numbers represents the width and which represents the height.

What I find more interesting is that I have much the same preference in the following case.

```python
person = Person(
    "Miles Davis",
    1926,
)
```

```python
person = Person(
    name="Miles Davis",
    birth_year=1926,
)
```

I know that Miles Davis was born in 1926. I would have little difficulty guessing what either argument represents. Suppose I had written the `Person` class myself and knew the names and order of its parameters.

I would still prefer to see their names.

I think part of what I like about these expressions is how little I have to infer. In that respect, my reasons for liking Python and Flutter may be quite similar.

But I also find something satisfying about seeing the role of each element and its relationship to the others [[What Is Not Made Explicit|made explicit]], even when I already understand them.

I suppose I feel much the same way about a well-organized bookshelf.

It makes it easier to find a particular book, but I also enjoy looking at it when I am not looking for anything in particular.
