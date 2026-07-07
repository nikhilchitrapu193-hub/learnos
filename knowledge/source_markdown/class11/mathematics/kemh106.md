100 MATHEMATICS 



**Chapter** 

**6** 

# **PERMUTATIONS AND COMBINATIONS** 

v **_Every body of discovery is mathematical in form because there is no other guidance we can have – DARWIN_** v 

## **<mark>6.1</mark> Introduction** 

Suppose you have a suitcase with a number lock. The number lock has 4 wheels each labelled with 10 digits from 0 to 9. The lock can be opened if 4 specific digits are arranged in a particular sequence with no repetition. Some how, you have forgotten this specific sequence of digits. You remember only the first digit which is 7. In order to open  the lock, how many sequences of 3-digits you may have to check with? To answer this question, you may, immediately, start listing all possible arrangements of  9 remaining digits taken 3 at a time. But, this method will be tedious, because the number of possible sequences may be large. Here, in this Chapter, we shall learn some basic counting techniques which will 



enable us to answer this question without actually listing 3-digit arrangements. In fact, these techniques will be useful in determining the number of different ways of arranging and selecting objects without actually listing them. As a first step, we shall examine a principle which is most fundamental to the learning of these techniques. 

## **<mark>6.2</mark> Fundamental Principle of Counting** 

Let us consider the following problem. Mohan has 3 pants and 2 shirts. How many different pairs of a pant and a shirt, can he dress up with? There are 3 ways in which a pant can be chosen, because there are 3 pants available. Similarly, a shirt can be chosen in 2 ways. For every choice of a pant, there are 2 choices of a shirt. Therefore, there are 3 × 2 = 6 pairs of a pant and a shirt. 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       101 

Let us name the three pants as P1, P2 , P3  and the two shirts as S1, S2. Then, these six possibilities can be illustrated in the Fig. 6.1. 

Let us consider another problem 

of the same type. 

Sabnam has 2 school bags, 3 tiffin boxes and 2 water bottles. In how many ways can she carry these items (choosing one each). 

A school  bag can be chosen in 2 different ways. After a school bag is chosen, a tiffin box can be chosen in 3 different ways. Hence, there are 2 × 3 = 6 pairs of school bag and a tiffin box. For each of these pairs a water bottle can be chosen in 2 different ways. **Fig 6.1** Hence, there are 6 × 2 = 12 different ways in which, Sabnam can carry these items to school. If we name the 2 school bags as B1, B2, the three tiffin boxes as T1, T2, T3 and the two water bottles as W1, W2, these possibilities can be illustrated in the Fig. 6.2. 

**Fig 6.2** 

Reprint 2026-27 

102       MATHEMATICS 

In fact, the problems of the above types are solved by applying the following principle known as the _fundamental principle of counting_ , or, simply, the _multiplication principle_ , which states that 

_“If an event can occur in m different ways, following which another event can occur in n different ways, then the total number of occurrence of the events in the given order is m×n.”_ 

The above principle can be generalised for any finite number of events. For example, for 3 events, the principle is as follows: 

‘If an event can occur in _m_ different ways, following which another event can occur in _n_ different ways, following which a third event can occur in _p_ different ways, then the total number of occurrence to ‘the events in the given order is _m_ × _n_ × _p_ .” 

In the first problem, the required number of ways of wearing a pant and a shirt was the number of different ways of the occurence of the following events in succession: 

(i) the event of choosing a pant 

(ii) the event of choosing a shirt. 

In the second problem, the required number of ways was the number of different ways of the occurence of the following events in succession: 

(i) the event of choosing a school bag 

(ii) the event of choosing a tiffin box 

(iii) the event of choosing a water bottle. 

Here, in both the cases, the events in each problem could occur in various possible orders. But, we have to choose any one of the possible orders and count the number of different ways of the occurence of the events in this chosen order. 

**Example 1** Find the number of 4 letter words, with or without meaning, which can be formed out of the letters of the word ROSE, where the repetition of the letters is not allowed. 

**Solution** There are as many words as there are ways of filling in 4 vacant places 

by the 4 letters, keeping in mind that the repetition is not allowed. The 

first place can be filled in 4 different ways by anyone of the 4 letters R,O,S,E. Following which, the second place can be filled in by anyone of the remaining 3 letters in 3 different ways, following which the third place can be filled in 2 different ways; following which, the fourth place can be filled in 1 way. Thus, the number of ways in which the 4 places can be filled, by the multiplication principle, is 4 × 3 × 2 × 1 = 24. Hence, the required number of words is 24. 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       103 

<mark>A</mark><sup>**<mark>Note</mark>**If the repetition of the letters was allowed, how many words can be formed?</sup> One can easily understand that each of the 4 vacant places can be filled in succession in 4 different ways. Hence, the required number of words = 4 × 4 × 4 × 4 = 256. 

**Example 2** Given 4 flags of different colours, how many different signals can be generated, if a signal requires the use of 2 flags one below the other? 

**Solution** There will be as many signals as there are ways of filling in 2 vacant places 

in succession by the 4 flags of different colours. The upper vacant place can be filled in 4 different ways by anyone of the 4 flags; following which, the lower vacant place can be filled in 3 different ways by anyone of the remaining 3 different flags. Hence, by the multiplication principle, the required number of signals = 4 × 3 = 12. 

**Example 3** How many 2 digit even numbers can be formed from the digits 1, 2, 3, 4, 5 if the digits can be repeated? 

**Solution** There will be as many ways as there are ways of filling 2 vacant places 

in succession by the five given digits. Here, in this case, we start filling in unit’s place, because the options for this place are 2 and 4 only and this can be done in 2 ways; following which the ten’s place can be filled by any of the 5 digits in 5 different ways as the digits can be repeated. Therefore, by the multiplication principle, the required number of two digits even numbers is 2 × 5, i.e., 10. 

**Example 4** Find the number of different signals that can be generated by arranging at least 2 flags in order (one below the other) on a vertical staff, if five different flags are available. 

**Solution** A signal can consist of either 2 flags, 3 flags, 4 flags or 5 flags. Now, let us count the possible number of signals consisting of 2 flags, 3 flags, 4 flags and 5 flags separately and then add the respective numbers. 

There will be as many 2 flag signals as there are ways of filling in 2 vacant places 

in succession by the 5 flags available. By Multiplication rule, the number of ways is 5 × 4 = 20. 

Similarly, there will be as many 3 flag signals as there are ways of filling in 3 

vacant places in succession by the 5 flags. 

Reprint 2026-27 

104       MATHEMATICS 

The number of ways is 5 × 4 × 3 = 60. 

Continuing the same way, we find that 

The number of 4 flag signals = 5 × 4 × 3 × 2 = 120 and the number of 5 flag signals = 5 × 4 × 3 × 2 × 1 = 120 Therefore, the required no of signals = 20 + 60 + 120 + 120 = 320. 

## **<mark>EXERCISE 6.1</mark>** 

**1.** How many 3-digit numbers can be formed from the digits 1, 2, 3, 4 and 5 assuming that 

   - (i) repetition of the digits is allowed? 

   - (ii) repetition of the digits is not allowed? 

**2.** How many 3-digit even numbers can be formed from the digits 1, 2, 3, 4, 5, 6 if the digits can be repeated? 

**3.** How many 4-letter code can be formed using the first 10 letters of the English alphabet, if no letter can be repeated? 

**4.** How many 5-digit telephone numbers can be constructed using the digits 0  to 9 if each number starts with 67 and no digit appears more than once? 

**5.** A coin is tossed 3 times and the outcomes are recorded. How many possible outcomes are there? 

**6.** Given 5 flags of different colours, how many different signals can be generated if each signal requires the use of 2 flags, one below the other? 

## **<mark>6.3</mark> Permutations** 

In Example 1 of  the previous Section, we are actually counting the different possible arrangements of the letters such as ROSE, REOS, ..., etc. Here, in this list, each arrangement is different from other. In other words, the order of writing the letters is important. Each arrangement is called a _permutation of_ 4 _different letters taken all at a time_ . Now, if we have to determine the number of 3-letter words, with or without meaning, which can be formed out of the letters of the word NUMBER, where the repetition of the letters is not allowed, we need to count the arrangements NUM, NMU, MUN, NUB, ..., etc. Here, we are counting the permutations of 6 different letters taken 3 at a time. The required number of words = 6 × 5 × 4 = 120 (by using multiplication principle). 

If the repetition of the letters was allowed, the required number of words would be 6 × 6 × 6 = 216. 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       105 

**<mark>Definition 1</mark>** A permutation is an arrangement in a definite order of a number of objects taken some or all at a time. 

In the following sub-section, we shall obtain the formula needed to answer these questions immediately. 

**6.3.1** **_Permutations when all the objects are distinct_** 

**Theorem 1** The number of permutations of _n_ different objects taken _r_ at a time, where 0 < _r_ ≤ _n_ and the objects do not repeat  is _n_ ( _n_ – 1) ( _n_ – 2). . .( _n_ – _r_ + 1), which is denoted by<sup>_n_</sup> P _r._ 

**Proof** There will be as many permutations as there are ways of filling in _r_ vacant 

places . . . by ← _r_ vacant places → 

the _n_ objects. The first place can be filled in _n_ ways; following which, the second place can be filled in ( _n_ – 1) ways, following which the third place can be filled in ( _n_ – 2) ways,..., the _r_ th place can be filled in ( _n_ – ( _r_ – 1)) ways. Therefore, the number of ways of filling in _r_ vacant places in succession is _n_ ( _n_ – 1) ( _n_ – 2) . . .   ( _n_ – ( _r_ – 1)) or _n_ ( _n_ – 1) ( _n_ – 2) ... ( _n_ – _r_ + 1) 

This expression for<sup>_n_</sup> P _r_ is cumbersome and we need a notation which will help to reduce the size of this expression. The symbol _n_ ! (read as factorial _n_ or _n_ factorial ) comes to our rescue. In the following text we will learn what actually _n_ ! means. 

**6.3.2** **_Factorial notation_** The notation _n_ ! represents the product of first _n_ natural numbers, i.e., the product 1 × 2 × 3 × . . . × ( _n_ – 1) × _n_ is denoted as _n_ !. We read this symbol as ‘ _n_ factorial’. Thus, 1 × 2 × 3 × 4 . . .  × ( _n_ – 1) × _n_ = _n_ ! 



We define 0 ! = 1 

We can write   5 ! = 5 × 4 ! = 5 × 4 × 3 ! = 5 × 4 × 3 × 2 ! 

= 5 × 4 × 3 × 2 × 1! 

Clearly, for a natural number _n_ 



and so on. 

Reprint 2026-27 

106       MATHEMATICS 



Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       107 





(i) _n_ = 6, _r_ = 2 (ii) _n_ = 9, _r_ = 5. 

**6.3.3** **_Derivation of the formula for_**<sup>**_n_**</sup> **_Pr_** 



Let us now go back to the stage where we had determined the following formula: 



Multiplying numerator and denomirator by ( _n_ – _r_ ) ( _n_ – _r_ – 1) . . . 3 × 2 × 1, we get 



This is a much more convenient expression for<sup>_n_</sup> P _r_ than the previous one. 



Counting permutations is merely counting the number of ways in which some or all objects at a time are rearranged. Arranging no object at all is the same as leaving behind all the objects and we know that there is only one way of doing so. Thus, we can have 



Therefore, the formula (1) is applicable for _r_ = 0 also. 



Reprint 2026-27 

108       MATHEMATICS 

**Theorem 2** The number of permutations of _n_ different objects taken _r_ at a time, where repetition is allowed, is _n_<sup>_r_</sup> . 

Proof is very similar to that of Theorem 1 and is left for the reader to arrive at. Here, we are solving some of the problems of the pervious Section using the formula for<sup>_n_</sup> P to illustrate its usefulness. _r_ 

In Example 1, the required number of words =<sup>4</sup> P4 = 4! = 24. Here repetition is not allowed.  If repetition is allowed, the required number of words would be 4<sup>4</sup> = 256. 

The number of 3-letter words which can be formed by the letters of the word 



allowed. If  the repetition is allowed,the required number of words would be 6<sup>3</sup> = 216. 

The number of ways in which a Chairman and a Vice-Chairman can be chosen from amongst a group of 12 persons assuming that one person can not hold more than 



**6.3.4** **_Permutations when all the objects are not distinct objects_** Suppose we have to find the number of ways of rearranging the letters of the word ROOT. In this case, the letters of the word are not all different. There are 2 Os, which are of the same kind. Let us treat, temporarily, the 2 Os as different, say, O1 and O2. The number of permutations of 4-different letters, in this case, taken all at a time is 4!. Consider one of these permutations say, RO1O2T. Corresponding to this permutation,we have 2 ! permutations RO1O2T and RO2O1T which will be exactly the same permutation if O1 and O2 are not treated as different, i.e., if O1 and O2 are the same O at both places. 



Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       109 

|1<br>2<br>2<br>1<br>RO T O<br>RO T O<br><br><br>R O T O|
|---|
|1<br>2<br>2<br>1<br>T O R O<br>T O R O<br><br><br>T O R O|
|1<br>2<br>2<br>1<br>RTO O<br>RTO O<br><br><br>R T O O|
|1<br>2<br>2<br>1<br>T R O O<br>T R O O<br><br><br>T R O O<br>1<br>2<br>2<br>1<br>O O R T<br>O O T R<br><br><br>O O R T|
|1<br>2<br>2<br>1<br>O R O T<br>O R O T<br><br><br>O R O T<br>1<br>2<br>2<br>1<br>O T O R<br>O T O R<br><br><br>O T O R|
|1<br>2<br>2<br>1<br>O R T O<br>O R T O<br><br><br>O R T O|
|1<br>2<br>2<br>1<br>O T R O<br>O T R O<br><br><br>O T R O<br>1<br>2<br>2<br>1<br>O O T R<br>O O T R<br><br><br>O O T R<br>Let us now find the number of ways of rearranging the letters of the word<br>INSTITUTE. In this case there are 9 letters, in which I appears 2 times and T appears<br>3 times.|



Temporarily, let us treat these letters different and name them as I1, I2, T1,  T2, T3. The number of permutations of 9 different letters, in this case, taken all at a time is 9 !. Consider one such permutation, say, I1 NT1 SI2 T2 U E T3.  Here if I1, I2 are not same 

Reprint 2026-27 

110       MATHEMATICS 

and T1, T2, T3 are not same, then I1, I2 can be arranged in 2! ways and T1, T2, T3 can be arranged in 3! ways. Therefore, 2! × 3! permutations will be just the same permutation corresponding to this chosen permutation I1NT1SI2T2UET3. Hence, total number of 

9! different permutations will be 2!3! 

We can state (without proof) the following theorems: 

**Theorem 3** The number of permutations of _n_ objects, where _p_ objects are of the 



In fact, we have a more general theorem. 

**Theorem 4** The number of permutations of _n_ objects, where _p_ 1 objects are of one kind _, p_ 2 are of second kind, ..., _pk_ are of _k_<sup>th</sup> kind and the rest, if any, are of different 



**Example 9** Find the number of permutations of the letters of the word ALLAHABAD. 

**Solution** Here, there are 9 objects (letters) of which there are 4A’s, 2 L’s and rest are all different. 



**Example 10** How many 4-digit numbers can be formed by using the digits 1 to 9 if repetition of digits is not allowed? 

**Solution** Here order matters for example 1234 and 1324 are two different numbers. Therefore, there will be as many 4 digit numbers as there are permutations of 9 different digits taken 4 at a time. 



**Example 11** How many numbers lying between 100 and 1000 can be formed with the digits 0, 1, 2, 3, 4, 5, if the repetition of the digits is not allowed? 

**Solution** Every number between 100 and 1000 is a 3-digit number. We, first, have to 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       111 

count the permutations of 6 digits taken 3 at a time. This number would be<sup>6</sup> P3. But, these permutations will include those also where 0 is at the 100’s place. For example, 092, 042, . . ., etc are such numbers which are actually 2-digit numbers and hence the number of such numbers has to be subtracted from<sup>6</sup> P3 to get the required number. To get the number of such numbers, we fix 0 at the 100’s place and rearrange the remaining 5 digits taking 2 at a time. This number is<sup>5</sup> P2. So 



**Example 12** Find the value of _n_ such that 



**Solution** (i) Given that 



Therefore, by dividing both sides by _n_ ( _n_ – 1) ( _n_ – 2), we get 

( _n_ – 3 ( _n_ – 4) = 42 or _n_<sup>2</sup> –  7 _n_ –  30 = 0 or _n_<sup>2</sup> – 10 _n_ + 3 _n_ – 30 or ( _n_ – 10) ( _n_ + 3) = 0 or _n_ –  10 = 0or _n_ + 3 = 0 or _n_ = 10 or _n_ =  – 3 As _n_ cannot be  negative, so _n_ = 10. 



Therefore 3 _n_ ( _n_ – 1) ( _n_ – 2) ( _n_ – 3) = 5( _n_ – 1) ( _n_ – 2) ( _n_ – 3) ( _n_ – 4) or 3 _n_ = 5 ( _n_ – 4) [as ( _n_ – 1) ( _n_ – 2) ( _n_ – 3) ≠ 0, _n_ > 4] or _n_ = 10. 

Reprint 2026-27 

112       MATHEMATICS 

**Example 13** Find _r_ , if  5<sup>4</sup> P _r_ = 6<sup>5</sup> P _r_ –1 . 



**Example 14** Find the number of different  8-letter arrangements that can be made from the letters of the word DAUGHTER so that 

(i) all vowels occur together (ii) all vowels do not occur together. 

**Solution** (i) There are 8 different letters in the word DAUGHTER, in which there are 3 vowels, namely, A, U and E. Since the vowels have to occur together, we can for the time being, assume them as a single object (AUE). This single object together with 5 remaining letters (objects) will be counted as 6 objects. Then we count permutations of these 6 objects taken all at a time. This number would be<sup>6</sup> P6 = 6!. Corresponding to each of these permutations, we shall have 3! permutations of the three vowels A, U, E taken all at a time . Hence, by the multiplication principle the required number of permutations = 6 ! × 3 ! = 4320. 

(ii) If we have to count those permutations in which all vowels are never together, we first have to find all possible arrangments of 8 letters taken all  at a time, which can be done in 8! ways. Then, we have to subtract from this number, the number of permutations in which the vowels are always together. 



**Example 15** In how many ways can 4 red, 3 yellow and 2 green discs be arranged in a row if the discs of the same colour are indistinguishable ? 

**Solution** Total number of discs are 4 + 3 + 2 = 9. Out of 9 discs, 4 are of the first kind 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       113 

(red), 3 are of the second kind (yellow) and 2 are of the third kind (green). 



**Example 16** Find the number of arrangements of the letters of the word INDEPENDENCE. In how many of these arrangements, 

- (i) do the words start with P 

- (ii) do all the vowels always occur together 

- (iii) do the vowels never occur together 

- (iv) do the words begin with I and end in P? 

**Solution** There are 12 letters, of which N appears 3 times, E appears 4 times and D appears 2 times and the rest are all different. Therefore 



- (i) Let us fix P at the extreme left position, we, then, count the arrangements of the remaining 11 letters. Therefore, the required number of words starting with P 



- (ii) There are 5 vowels in the given word, which are 4 Es and 1 I. Since, they have 

   - to always occur together, we treat them as a single object <u>EEEEI</u> for the time being. This single object together with 7 remaining objects will account for 8 objects. These 8 objects, in which there are 3Ns and 2 Ds, can be rearranged in 

   - 8! 

   - 3! 2!<sup>ways. Corresponding to each of these arrangements, the 5 vowels E, E, E,</sup> 





- (iii) The required number of arrangements 

- = the total number of arrangements (without any restriction) – the number 

- of arrangements where all the vowels occur together. 

Reprint 2026-27 

114       MATHEMATICS 

      - = 1663200 – 16800  = 1646400 

- (iv) Let us fix I and P at the extreme ends (I at the left end and P at the right end). We are left with 10 letters. 

   - Hence, the required number of arrangements 



## **<mark>EXERCISE 6.3</mark>** 

**1.** How many 3-digit numbers can be formed by using the digits 1 to 9 if no digit is repeated? 

**2.** How many 4-digit numbers are there with no digit repeated? 

**3.** How many 3-digit even numbers can be made using the digits 1, 2, 3, 4, 6, 7, if no digit is repeated? 

**4.** Find the number of 4-digit numbers that can be formed using the digits 1, 2, 3, 4, 5 if no digit is repeated. How many of these will be even? 

**5.** From a committee of 8 persons, in how many ways can we choose a chairman and a vice chairman assuming one person can not hold more than one position? 

**6.** Find _n_ if<sup>_n_– 1</sup> P :<sup>_n_</sup> P = 1 : 9. 3 4 

- 6 6 

- **7.** Find _r_ if (i)<sup>5</sup> P _r_ = 2 P _r_ −1 (ii)<sup>5</sup> P _r_ = P _r_ −1 . 

**8.** How many words, with or without meaning, can be formed using all the letters of the word EQUATION, using each letter exactly once? 

**9.** How many words, with or without meaning can be made from the letters of the word MONDAY, assuming that no letter is repeated, if. 

   - (i) 4 letters are used at a time, (ii) all letters are used at a time, 

   - (iii) all letters are used but first letter is a vowel? 

**10.** In how many of the distinct permutations of the letters in MISSISSIPPI do the four I’s not come together? 

**11.** In how many ways can the letters of the word PERMUTATIONS be arranged if the (i) words start with P and end with S, (ii) vowels are all together, 

(iii) there are always 4 letters between P and S? 

## **<mark>6.4</mark> Combinations** 

Let us now assume that there is a group of 3 lawn tennis players X, Y, Z. A team consisting of 2 players is to be formed. In how many ways can we do so? Is the team of X and Y different from the team of Y and X ? Here, order is not important. In fact, there are only 3 possible ways in which the team could be constructed. 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       115 







**Fig. 6.3** 

These are XY, YZ and ZX (Fig 6.3). 

Here, each selection is called a _combination of 3 different objects taken 2 at a time_ . In a combination, the order is not important. 

Now consider some more illustrations. 

Twelve persons meet in a room and each shakes hand with all the others. How do we determine the number of hand shakes. X shaking hands with Y and  Y with X will not be two different hand shakes. Here, order is not important. There will be as many hand shakes as there are combinations of 12 different things taken 2 at a time. 

Seven points lie on a circle. How many chords can be drawn by joining these points pairwise? There will be as many chords as there are combinations of 7 different things taken 2 at a time. 

Now, we obtain the formula for finding the number of combinations of _n_ different objects taken _r_ at a time, denoted by<sup>_n_</sup> C _r_ .. 

Suppose we have 4 different objects A, B, C and D. Taking 2 at a time, if we have to make combinations, these will be AB, AC, AD, BC, BD, CD. Here,  AB and BA are the same combination as order does not alter the combination. This is why we have not included BA, CA, DA, CB, DB and DC in this list. There are as many as 6 combinations of 4 different objects taken 2 at a time, i.e.,<sup>4</sup> C2 = 6. 

Corresponding to each combination in the list, we can arrive at 2! permutations as 2 objects in each combination can be rearranged in 2! ways. Hence, the number of permutations =<sup>4</sup> C2 × 2!. 

On the other hand, the number of permutations of 4 different things taken 2 at a time =<sup>4</sup> P2. 



Now, let us suppose that we have 5 different objects A, B, C, D, E. Taking 3 at a time, if we have to make combinations, these will be ABC, ABD, ABE, BCD, BCE, CDE, ACE, ACD, ADE, BDE. Corresponding to each of these<sup>5</sup> C3 combinations, there are 3! permutations, because, the three objects in each combination can be 

Reprint 2026-27 

116       MATHEMATICS 

rearranged in 3 ! ways. Therefore, the total of permutations =<sup>5</sup> C3 × 3! 



These examples suggest the following theorem showing relationship between permutaion and combination: 

_n n_ **Theorem 5** P _r_ = C _r_<sup>_r_</sup> !, 0 < _r_ ≤ _n_ . 

**Proof** Corresponding to each combination of<sup>_n_</sup> C _r_ , we  have _r_ ! permutations, because _r_ objects in every combination can be rearranged in _r_ ! ways. 

Hence, the total number of permutations of _n_ different things taken _r_ at a time 

is<sup>_n_</sup> C _r_ × _r_ !. On the other hand, it is _n_ P _r_<sup>. Thus</sup> 



**2.** We define<sup>_n_</sup> C0 = 1, i.e., the number of combinations of _n_ different things taken nothing at all is considered to be 1. Counting combinations is merely counting the number of ways in which some or all objects at a time are selected. Selecting nothing at all is the same as leaving behind all the objects and we know that there is only one way of doing so. This way we define<sup>_n_</sup> C0 = 1. 





Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       117 

i.e., selecting _r_ objects out of _n_ objects is same as rejecting ( _n_ – _r_ ) objects. **5.** _n_ C _a_ = _n_ C _b_ ⇒ _a_ = _b_ or _a_ = _n_ – _b,_ i.e., _n_ = _a_ + _b n n n_ +1 **Theorem 6** C _r_ + C _r_ −1 = C _r_ 





**Example 18** A committee of 3 persons is to be constituted from a group of 2 men and 3 women. In how many ways can this be done? How many of these committees would consist of 1 man and 2 women? 

**Solution** Here, order does not matter. Therefore, we need to count combinations. There will be as many committees as there are combinations of 5 different persons 



Now, 1 man can be selected from 2 men in<sup>2</sup> C1 ways and 2 women can be selected from 3 women in<sup>3</sup> C2 ways. Therefore,  the required number of committees 

Reprint 2026-27 

118       MATHEMATICS 



**Example 19** What is the number of ways of choosing 4 cards from a pack of 52 playing cards? In how many of these 

- (i) four cards are of the same suit, 

- (ii) four cards belong to four different suits, 

- (iii) are face cards, 

- (iv) two are red cards and two are black cards, 

- (v) cards are of the same colour? 

**Solution** There will be as many ways of choosing 4 cards from 52 cards as there are combinations of 52 different things, taken 4 at a time. Therefore 



- (i) There are four suits: diamond, club, spade, heart and there are 13 cards of each suit. Therefore, there are<sup>13</sup> C4 ways of choosing 4 diamonds. Similarly, there are 13C4 ways of choosing 4 clubs, 13C4 ways of choosing 4 spades and 13C4  ways of choosing 4 hearts. Therefore 

The required number of ways =<sup>13</sup> C4 +<sup>13</sup> C4 +<sup>13</sup> C4 +<sup>13</sup> C4. 



- (ii) There are13 cards in each suit. 

Therefore, there are<sup>13</sup> C1 ways of choosing 1 card from 13 cards of diamond, 13C1 ways of choosing 1 card from 13 cards of hearts, 13C1 ways of choosing 1 card from 13 cards of clubs,<sup>13</sup> C1 ways of choosing 1 card from 13 cards of spades. Hence, by multiplication principle, the required number of ways 



- (iii) There are 12 face cards and 4 are to be selected out of these 12 cards. This can be 

12! = 495 done in<sup>12</sup> C4 ways. Therefore, the required number of ways = 4! 8! . 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       119 

- (iv) There are 26 red cards and 26 black cards. Therefore, the required number of ways =<sup>26</sup> C2 × 26C2 



- (v) 4 red cards can be selected out of 26 red cards in<sup>26</sup> C 4 ways. 4 black cards can be selected out of 26 black cards in<sup>26</sup> C4ways. 

Therefore, the required number of ways =<sup>26</sup> C4 +<sup>26</sup> C4 



## **<mark>EXERCISE 6.4</mark>** 

**1.** If<sup>_n_</sup> C8 =<sup>_n_</sup> C2, find<sup>_n_</sup> C2. 

**2.** Determine _n_ if (i)<sup>2</sup><sup>_n_</sup> C3 :<sup>_n_</sup> C3 = 12 : 1 (ii)<sup>2</sup><sup>_n_</sup> C3 :<sup>_n_</sup> C3 = 11 : 1 

**3.** How many chords can be drawn through 21 points on a circle? 

**4.** In how many ways can a team of 3 boys and 3 girls be selected from 5 boys and 4 girls? 

**5.** Find the number of ways of selecting 9 balls from 6 red balls, 5 white balls and 5 blue balls if each selection consists of 3 balls of each colour. 

**6.** Determine the number of 5 card combinations out of a deck of 52 cards if there is exactly one ace in each combination. 

**7.** In how many ways can one select a cricket team of eleven from 17 players in which only 5 players can bowl if each cricket team of  11 must include exactly 4 bowlers? 

**8.** A bag contains 5 black and 6 red balls. Determine the number of ways in which 2 black and 3 red balls can be selected. 

**9.** In how many ways can a student choose a programme of 5 courses if 9 courses are available and 2 specific courses are compulsory for every student? 

## **_Miscellaneous Examples_** 

**Example 20** How many words, with or without meaning, each of 3 vowels and 2 consonants can be formed from the letters of the word INVOLUTE ? 

**Solution** In the word INVOLUTE, there are 4 vowels, namely, I,O,E,Uand 4 consonants, namely, N, V, L and T. 

Reprint 2026-27 

#### 120       MATHEMATICS 

The number of ways of selecting 3 vowels out of 4 =<sup>4</sup> C3 = 4. The number of ways of selecting 2 consonants out of 4 =<sup>4</sup> C2 = 6. 

Therefore, the number of combinations of 3 vowels and 2 consonants is 4 × 6 = 24. 

Now, each of these 24 combinations has 5 letters which can be arranged among themselves in 5 ! ways. Therefore, the required number of different words is 24 × 5 ! = 2880. 

**Example 21** A group consists of 4 girls and 7 boys. In how many ways can a team of 5 members be selected if the team has (i) no girl ?  (ii) at least one boy and one girl ? (iii) at least 3 girls ? 

**Solution** (i) Since, the team will not  include any girl, therefore, only boys are to be selected. 5 boys out of 7 boys can be selected in<sup>7</sup> C5 ways. Therefore, the required 



- (ii) Since, at least one boy and one girl are to be there in every team. Therefore, the team can consist of 

   - (a) 1 boy and 4 girls (b) 2 boys and 3 girls 

   - (c) 3 boys and 2 girls (d) 4 boys and 1 girl. 

      - 1 boy and 4 girls can be selected in<sup>7</sup> C1 ×<sup>4</sup> C4 ways. 

      - 2 boys and 3 girls can be selected in<sup>7</sup> C2 ×<sup>4</sup> C3 ways. 

      - 3 boys and 2 girls can be selected in<sup>7</sup> C3 ×<sup>4</sup> C2 ways. 

      - 4 boys and 1 girl can be selected in<sup>7</sup> C4 ×<sup>4</sup> C1 ways. 

Therefore, the required number of ways 



= 7 + 84 + 210 + 140 = 441 

- (iii) Since, the team has to consist of at least 3 girls, the team can consist of (a) 3 girls and 2 boys, or (b) 4 girls and 1 boy. 

Note that the team cannot have all 5 girls, because, the group has only 4 girls. 

3 girls and 2 boys can be selected in<sup>4</sup> C3 ×<sup>7</sup> C2 ways. 

- 4 girls and 1 boy can be selected in<sup>4</sup> C4 ×<sup>7</sup> C1 ways. 

Therefore, the required number of ways 



Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       121 

**Example 22** Find the number of words with or without meaning which can be made using all the letters of the word AGAIN. If these words are written as in a dictionary, what will be the 50<sup>th</sup> word? 

**Solution** There are 5 letters in the word AGAIN, in which A appears 2 times. Therefore, 



To get the number of words starting with A, we fix the letter A at the extreme left position, we then rearrange the remaining 4 letters taken all at a time. There will be as many arrangements of these 4 letters taken 4 at a time as there are permutations of 4 different things taken 4 at a time. Hence, the number of words starting with 

4! A =  4! = 24. Then, starting with G, the number of words = = 12 as after placing G 2! 

at the extreme left position, we are left with the letters A, A, I and N. Similarly, there are 12 words starting with the next letter I. Total number of words so far obtained = 24 + 12 + 12 =48. 

The 49<sup>th</sup> word is NAAGI. The 50<sup>th</sup> word is NAAIG. 

**Example 23** How many numbers greater than 1000000 can be formed by using the digits 1, 2, 0, 2, 4, 2, 4? 

**Solution** Since, 1000000 is a 7-digit number and the number of digits to be used is also 7. Therefore, the numbers to be counted will be 7-digit only. Also, the numbers have to be greater than 1000000, so they can begin either with 1, 2 or 4. 



fixed at the extreme left position, the remaining digits to be rearranged will be 0, 2, 2, 2, 4, 4, in which there are 3,  2 _s_ and 2, 4 _s_ . 

Total numbers begining with 2 





Reprint 2026-27 

122       MATHEMATICS 

Therefore, the required number of numbers  = 60 + 180 + 120 = 360. 

### **Alternative Method** 

7! The number of 7-digit arrangements, clearly, 3! 2!<sup>=</sup> 420 . But, this will include those numbers also, which have 0 at the extreme left position. The number of such 

6! arrangements 3! 2!<sup>(by fixing 0 at the extreme left position) = 60.</sup> 

Therefore, the required number of numbers = 420 – 60 = 360. 

<mark>A</mark><sup>**<mark>Note</mark>**If one or more than one  digits given in the list is repeated, it will be</sup> understood that in any number, the digits can be used as many times as is given in the list, e.g., in the above example 1 and 0 can be used only once whereas 2 and 4 can be used 3 times and 2 times, respectively. 

**Example 24** In how many ways can 5 girls and 3 boys be seated in a row so that no two boys are together? 

**Solution** Let us first seat the 5 girls. This can be done in 5! ways. For each such arrangement, the three boys can be seated only at the cross marked places. × G × G × G × G × G ×. 

There are 6 cross marked places and the three boys can be seated in<sup>6</sup> P3  ways. Hence, by multiplication principle,  the total number of ways 





## **_Miscellaneous Exercise on Chapter 6_** 

**1.** How many words, with or without meaning, each of 2 vowels and 3 consonants can be formed from the letters of the word DAUGHTER ? 

**2.** How many words, with or without meaning, can be formed using all the letters of the word EQUATION at a time so that the vowels and consonants occur together? 

**3.** A committee of 7 has to be formed from 9 boys and 4 girls. In how many ways can this be done when the committee consists of: 

   - (i) exactly 3 girls ? (ii) atleast 3 girls ?    (iii) atmost 3 girls ? 

**4.** If the different permutations of all the letter of the word EXAMINATION are 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       123 

listed as in a dictionary, how many words are there in this list before the first word starting with E ? 

**5.** How many 6-digit numbers can be formed from the digits 0, 1, 3, 5, 7 and 9 which are divisible by 10 and no digit is repeated ? 

**6.** The English alphabet has 5 vowels and 21 consonants. How many words with two different vowels and 2 different consonants can be formed from the alphabet ? 

**7.** In an examination, a question paper consists of 12 questions divided into two parts i.e., Part I and Part II, containing 5 and 7 questions, respectively.  A student is required to attempt 8 questions in all, selecting at least 3 from each part. In how many ways can a student select the questions ? 

**8.** Determine the number of 5-card combinations out of a deck of 52 cards if each selection of 5 cards has exactly one king. 

**9.** It is required to seat 5 men and 4 women in a row so that the women occupy the even places. How many such arrangements are possible ? 

**10.** From a class of 25 students, 10 are to be chosen for an excursion party. There are 3 students who decide that either all of them will join or none of them will join. In how many ways can the excursion party be chosen ? 

**11.** In how many ways can the letters of the word ASSASSINATION be arranged so that all the S’s are together ? 

## **_Summary_** 

- ® _Fundamental principle of counting_ If an event can occur in _m_ different ways, following which another event can occur in _n_ different ways, then the total number of occurrence of the events in the given order is _m_ × _n_ . 

- ®<sup>The number of permutations of</sup><sup>_n_different things taken</sup><sup>_r_at a time, where</sup> 

_n_ ! repetition is not allowed, is denoted by<sup>_n_</sup> P _r_ and is given by<sup>_n_</sup> P _r_ = ( _n_ − _r_ )! , where 0 ≤ _r_ ≤ _n_ . 

- ® _n_ ! = 1 × 2 × 3 × ...× _n_ 

- ® _n_ ! = _n_ × ( _n_ – 1) ! 

- ® The number of permutations of _n_ different things, taken _r_ at a time, where repeatition is allowed, is _n_<sup>_r_</sup> . 

- ® The number of permutations of _n_ objects taken all at a time, where _p_ 1  objects 

Reprint 2026-27 

124       MATHEMATICS 

are of first kind, _p_ 2 objects are of the second kind, ..., _pk_ objects are of the _k_<sup>th</sup> _n_ ! kind and rest, if any, are all different is _p_ 1! _p_ 2 ! _... pk_ !<sup>.</sup> 

®<sup>The number of combinations of</sup><sup>_n_different things taken</sup><sup>_r_at a time, denoted by</sup> 

_n_ ! _n_ C _r_ , is given by _n_ C _r =_ = _r ( n_ ! − _r )_ ! _,_ 0 ≤ _r_ ≤ _n_ . 

## **_Historical Note_** 

The concepts of permutations and combinations can be traced back to the advent of Jainism in India and perhaps even earlier. The credit, however, goes to the Jains who treated its subject matter as a self-contained topic in mathematics, under the name _Vikalpa_ . 

Among the Jains, _Mahavira_ , (around 850) is perhaps the world’s first mathematician credited with providing the general formulae for permutations and combinations. 

In the 6th century B.C., _Sushruta,_ in his medicinal work, _Sushruta Samhita_ , asserts that 63 combinations can be made out of 6 different tastes, taken one at a time, two at a time, etc. _Pingala_ , a Sanskrit scholar around third century B.C., gives the method of determining the number of combinations of a given number of letters, taken one at a time, two at a time, etc. in his work _Chhanda Sutra_ . _Bhaskaracharya_ (born 1114) treated the subject matter of permutations and combinations under the name _Anka Pasha_ in his famous work _Lilavati._ In addition to the general formulae for<sup>_n_</sup> C _r_ and<sup>_n_</sup> P _r_ already provided by _Mahavira, Bhaskaracharya_ gives several important theorems and results concerning the subject. 

Outside India, the subject matter of permutations and combinations had its humble beginnings in China in the famous book I–King (Book of changes). It is difficult to give the approximate time of this work, since in 213 B.C., the emperor had ordered all books and manuscripts in the country to be burnt which fortunately was not completely carried out. Greeks and later Latin writers also did some scattered work on the theory of permutations and combinations. 

Some Arabic and Hebrew writers used the concepts of permutations and combinations in studying astronomy. _Rabbi ben Ezra,_ for instance, determined the number of combinations of known planets taken two at a time, three at a time and so on. This was around 1140. It appears that _Rabbi ben Ezra_ did not know 

Reprint 2026-27 

PERMUTATIONS AND COMBINATIONS       125 

the formula for<sup>_n_</sup> C _r_ . However, he was aware that<sup>_n_</sup> C _r_ =<sup>_n_</sup> C _n_ – _r_ for specific values _n_ and _r_ . In 1321, _Levi Ben Gerson_ , another Hebrew writer came up with the formulae for<sup>_n_</sup> P _r ,_<sup>_n_</sup> P _n and the general formula for_<sup>_n_</sup> C _r._ 



<!-- Start of picture text -->
The first book which gives a complete treatment of the subject matter of<br>permutations and combinations is Ars Conjectandi written by a Swiss,  Jacob<br>Bernoulli  (1654 – 1705), posthumously published in 1713. This book contains<br>essentially the theory of permutations and combinations as is known today.<br>— —<br>v<br><!-- End of picture text -->

Reprint 2026-27 

